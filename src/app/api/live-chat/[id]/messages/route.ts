/**
 * LIKEFOOD - Live Chat Messages API
 * GET  → Lấy messages của chat (polling: ?afterId=<last message id>)
 * POST → Gửi message mới (user/admin)
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import { notifyOwnerNewMessage } from "@/lib/chat/owner-notification";
import { getUserRole, isAdminRole, LIVE_CHAT_ERROR } from "@/lib/chat/live-chat-service";
import { applyRateLimit, liveChatMessageRateLimit, LIVE_CHAT_RATE_LIMITS } from "@/lib/ratelimit";
import { getRequestLanguage, tr } from "@/lib/i18n/server";

type RouteParams = { params: Promise<{ id: string }> };

const MAX_MESSAGE_LENGTH = 2000;

// ─── GET: Lấy messages (polling support) ─────────────────────

export async function GET(req: NextRequest, context: RouteParams) {
  const lang = getRequestLanguage(req);
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: tr(lang, "Bạn chưa đăng nhập", "Unauthorized") }, { status: 401 });
    }

    const { id } = await context.params;
    const chatId = Number(id);
    if (!Number.isInteger(chatId) || chatId <= 0) {
      return NextResponse.json({ error: tr(lang, "Mã phiên chat không hợp lệ", "Invalid chat ID") }, { status: 400 });
    }

    const userId = Number(session.user.id);

    // Verify access: user is owner or admin
    const chat = await prisma.livechat.findUnique({
      where: { id: chatId },
      select: { userId: true, status: true },
    });

    if (!chat) {
      return NextResponse.json({ error: tr(lang, "Không tìm thấy phiên chat", "Chat not found") }, { status: 404 });
    }

    const isOwner = chat.userId === userId;
    const isAdmin = isAdminRole(await getUserRole(userId));
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: tr(lang, "Bạn không có quyền thực hiện thao tác này", "Forbidden") }, { status: 403 });
    }
    // The owner of the chat always reads it as the customer (same rule as POST)
    const actAsAdmin = isAdmin && !isOwner;

    // Cursor: id of the last message the client already has (ids are monotonic,
    // unlike createdAt, so no message can be skipped). `since` kept for old clients.
    const afterIdParam = req.nextUrl.searchParams.get("afterId");
    const afterId = afterIdParam !== null && /^\d{1,10}$/.test(afterIdParam) ? Number(afterIdParam) : undefined;
    const sinceParam = req.nextUrl.searchParams.get("since");
    const sinceDate = !afterId && sinceParam ? new Date(sinceParam) : undefined;
    const since = sinceDate && !isNaN(sinceDate.getTime()) ? sinceDate : undefined;
    const hasCursor = afterId !== undefined || since !== undefined;
    const limit = Math.min(Number(req.nextUrl.searchParams.get("limit")) || 100, 200);

    // Customer side: a closed chat no longer returns its old history (initial load),
    // but a poll with a cursor still gets what arrived since (last staff reply + close notice).
    if (chat.status === "CLOSED" && !actAsAdmin && !hasCursor) {
      return NextResponse.json({
        messages: [],
        chatStatus: "CLOSED",
        lastId: null,
        serverTime: new Date().toISOString(),
      });
    }

    const messages = await prisma.livechatmessage.findMany({
      where: {
        chatId,
        ...(afterId !== undefined ? { id: { gt: afterId } } : since ? { createdAt: { gt: since } } : {}),
      },
      orderBy: { id: "asc" },
      take: limit,
    });

    // Auto-mark messages as read
    const readerType = actAsAdmin ? "ADMIN" : "USER";
    const otherSenderType = readerType === "USER" ? "ADMIN" : "USER";
    if (messages.some(m => m.senderType === otherSenderType && !m.isRead)) {
      await prisma.livechatmessage.updateMany({
        where: {
          chatId,
          senderType: { in: readerType === "USER" ? ["ADMIN", "AI"] : ["USER"] },
          isRead: false,
          id: { lte: messages[messages.length - 1].id },
        },
        data: { isRead: true },
      });
    }

    // Staff view: highest staff/system message id the customer has read (for the ✓✓ marks,
    // since incremental polls do not resend older messages)
    let readThroughId: number | null = null;
    if (actAsAdmin) {
      const agg = await prisma.livechatmessage.aggregate({
        where: { chatId, senderType: { in: ["ADMIN", "AI"] }, isRead: true },
        _max: { id: true },
      });
      readThroughId = agg._max.id ?? null;
    }

    return NextResponse.json({
      messages: messages.map(msg => ({
        id: msg.id,
        chatId: msg.chatId,
        senderType: msg.senderType,
        senderId: msg.senderId,
        senderName: msg.senderType === "AI" ? "LIKEFOOD AI" : msg.senderType === "ADMIN" ? tr(lang, "Nhân viên", "Staff") : tr(lang, "Bạn", "You"),
        content: msg.content,
        isRead: msg.isRead,
        createdAt: msg.createdAt.toISOString(),
      })),
      chatStatus: chat.status,
      lastId: messages.length > 0 ? messages[messages.length - 1].id : (afterId ?? null),
      readThroughId,
      serverTime: new Date().toISOString(),
    });
  } catch (error) {
    logger.error("[LIVE_CHAT] Get messages error", error as Error, { context: "live-chat-id-messages-api" });
    return NextResponse.json({ error: tr(lang, "Lỗi máy chủ", "Server error") }, { status: 500 });
  }
}

// ─── POST: Gửi message mới ──────────────────────────────────

export async function POST(req: NextRequest, context: RouteParams) {
  const lang = getRequestLanguage(req);
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: tr(lang, "Bạn chưa đăng nhập", "Unauthorized") }, { status: 401 });
    }

    const { id } = await context.params;
    const chatId = Number(id);
    if (!Number.isInteger(chatId) || chatId <= 0) {
      return NextResponse.json({ error: tr(lang, "Mã phiên chat không hợp lệ", "Invalid chat ID") }, { status: 400 });
    }

    const body = await req.json().catch(() => ({}));
    const { message } = (body ?? {}) as { message?: unknown };

    if (typeof message !== "string" || !message.trim()) {
      return NextResponse.json({ error: tr(lang, "Tin nhắn không được để trống.", "Message cannot be empty.") }, { status: 400 });
    }

    if (message.trim().length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json({ error: tr(lang, "Tin nhắn không được quá 2000 ký tự.", "Message cannot exceed 2000 characters.") }, { status: 400 });
    }

    const userId = Number(session.user.id);

    // Verify chat exists & determine sender type
    const chat = await prisma.livechat.findUnique({
      where: { id: chatId },
      include: { user: { select: { name: true } } },
    });

    if (!chat) {
      return NextResponse.json({ error: tr(lang, "Không tìm thấy phiên chat", "Chat not found") }, { status: 404 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true, name: true },
    });

    const isAdmin = isAdminRole(user?.role);
    // If this user is the OWNER of the chat, they are always "USER"
    // (even if they have admin role). Only admins responding to OTHER users' chats are "ADMIN".
    const isChatOwner = chat.userId === userId;
    const senderType = (isAdmin && !isChatOwner) ? "ADMIN" : "USER";

    if (!isAdmin && !isChatOwner) {
      return NextResponse.json({ error: tr(lang, "Bạn không có quyền thực hiện thao tác này", "Forbidden") }, { status: 403 });
    }

    if (chat.status === "CLOSED") {
      return NextResponse.json({
        error: tr(lang, "Phiên chat đã được đóng.", "This chat has been closed."),
        code: LIVE_CHAT_ERROR.CLOSED,
      }, { status: 409 });
    }

    // Each customer message pings Telegram: cap per user
    if (senderType === "USER") {
      const limited = await applyRateLimit(`user:${userId}`, liveChatMessageRateLimit, LIVE_CHAT_RATE_LIMITS.message);
      if (!limited.success) {
        return NextResponse.json(
          { error: tr(lang, "Bạn gửi tin nhắn quá nhanh. Vui lòng đợi một chút.", "You are sending messages too fast. Please wait a moment."), code: "RATE_LIMITED" },
          { status: 429, headers: limited.error?.headers }
        );
      }
    }

    // Create message
    const msg = await prisma.livechatmessage.create({
      data: {
        chatId,
        senderType,
        senderId: userId,
        content: message.trim(),
      },
    });

    // Update chat timestamp
    await prisma.livechat.update({
      where: { id: chatId },
      data: { updatedAt: new Date() },
    });

    // Auto-assign the admin replying to a waiting chat (never reopens a closed one)
    if (senderType === "ADMIN" && !chat.adminId) {
      await prisma.livechat.updateMany({
        where: { id: chatId, status: "OPEN", adminId: null },
        data: { adminId: userId, status: "ASSIGNED" },
      });
    }

    // Telegram notify if user sends message
    if (senderType === "USER") {
      notifyOwnerNewMessage({
        chatId,
        customerName: chat.user?.name ?? "Khách",
        message: message.trim(),
      }).catch(err => logger.error("[LIVE_CHAT] Telegram notify error", err as Error, { context: "live-chat-id-messages-api" }));
    }

    return NextResponse.json({
      message: {
        id: msg.id,
        chatId: msg.chatId,
        senderType: msg.senderType,
        senderId: msg.senderId,
        senderName: senderType === "ADMIN" ? (user?.name ?? tr(lang, "Nhân viên", "Staff")) : tr(lang, "Bạn", "You"),
        content: msg.content,
        isRead: msg.isRead,
        createdAt: msg.createdAt.toISOString(),
      },
    }, { status: 201 });
  } catch (error) {
    logger.error("[LIVE_CHAT] Send message error", error as Error, { context: "live-chat-id-messages-api" });
    return NextResponse.json({ error: tr(lang, "Không thể gửi tin nhắn.", "Could not send the message.") }, { status: 500 });
  }
}
