/**
 * LIKEFOOD - Live Chat API
 * POST → Tạo phiên chat mới (user)
 * GET  → Danh sách chats (admin) | ?mine=1 → phiên đang mở của user hiện tại
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import { notifyOwnerLiveChatStarted } from "@/lib/chat/owner-notification";
import {
  closeIdleChats,
  getUserActiveChat,
  getUserRole,
  isAdminRole,
} from "@/lib/chat/live-chat-service";
import { applyRateLimit, liveChatCreateRateLimit, LIVE_CHAT_RATE_LIMITS } from "@/lib/ratelimit";
import { getRequestLanguage, tr } from "@/lib/i18n/server";

const MAX_MESSAGE_LENGTH = 2000;
const MAX_SUBJECT_LENGTH = 191;

// ─── POST: Tạo chat mới ─────────────────────────────────────

export async function POST(req: NextRequest) {
  const lang = getRequestLanguage(req);
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: tr(lang, "Vui lòng đăng nhập để chat.", "Please sign in to chat.") }, { status: 401 });
    }

    const userId = Number(session.user.id);
    const body = await req.json().catch(() => ({}));
    const { message, subject } = (body ?? {}) as { message?: unknown; subject?: unknown };

    if (typeof message !== "string" || !message.trim()) {
      return NextResponse.json({ error: tr(lang, "Tin nhắn không được để trống.", "Message cannot be empty.") }, { status: 400 });
    }
    const firstMessage = message.trim();
    if (firstMessage.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json({ error: tr(lang, "Tin nhắn không được quá 2000 ký tự.", "Message cannot exceed 2000 characters.") }, { status: 400 });
    }
    if (subject != null && (typeof subject !== "string" || subject.trim().length > MAX_SUBJECT_LENGTH)) {
      return NextResponse.json({ error: tr(lang, "Chủ đề không hợp lệ.", "Invalid subject.") }, { status: 400 });
    }
    const cleanSubject = typeof subject === "string" && subject.trim() ? subject.trim() : null;

    // Re-use an active chat (cheap path, no rate-limit cost)
    const existingChat = await getUserActiveChat(userId);
    if (existingChat) {
      return NextResponse.json({
        chatId: existingChat.chatId,
        message: tr(lang, "Bạn đã có phiên chat đang mở.", "You already have an open chat."),
        existing: true,
        status: existingChat.status,
      });
    }

    // Every new chat pings Telegram: cap per user
    const limited = await applyRateLimit(`user:${userId}`, liveChatCreateRateLimit, LIVE_CHAT_RATE_LIMITS.create);
    if (!limited.success) {
      return NextResponse.json(
        { error: tr(lang, "Bạn đã mở quá nhiều phiên chat. Vui lòng thử lại sau.", "Too many chats started. Please try again later.") },
        { status: 429, headers: limited.error?.headers }
      );
    }

    // Lock the user row so a double click cannot create two OPEN chats
    const result = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT ma_nguoi_dung FROM nguoi_dung WHERE ma_nguoi_dung = ${userId} FOR UPDATE`;

      const active = await tx.livechat.findFirst({
        where: { userId, status: { in: ["OPEN", "ASSIGNED"] } },
        select: { id: true, status: true },
      });
      if (active) return { existing: true as const, chat: active };

      const chat = await tx.livechat.create({
        data: {
          userId,
          status: "OPEN",
          subject: cleanSubject,
          messages: {
            create: {
              senderType: "USER",
              senderId: userId,
              content: firstMessage,
            },
          },
        },
        include: {
          user: { select: { name: true } },
          messages: { select: { id: true }, take: 1, orderBy: { createdAt: "desc" } },
        },
      });
      return { existing: false as const, chat };
    });

    if (result.existing) {
      return NextResponse.json({
        chatId: result.chat.id,
        message: tr(lang, "Bạn đã có phiên chat đang mở.", "You already have an open chat."),
        existing: true,
        status: result.chat.status,
      });
    }

    const chat = result.chat;

    // NOTE: No AI auto-reply — user requested live chat to ONLY show real staff responses.
    // AI mode is a separate feature toggled by the user.

    // Telegram notification (non-blocking)
    notifyOwnerLiveChatStarted({
      chatId: chat.id,
      customerName: chat.user?.name ?? "Khách",
      firstMessage,
    }).catch(err => logger.error("[LIVE_CHAT] Telegram notify error", err as Error, { context: "live-chat-api" }));

    return NextResponse.json({
      chatId: chat.id,
      messageId: chat.messages[0]?.id ?? 0,
      message: tr(lang, "Phiên chat đã được tạo! Nhân viên sẽ phản hồi sớm.", "Chat started! Our staff will reply soon."),
      existing: false,
      status: chat.status,
    }, { status: 201 });
  } catch (error) {
    logger.error("[LIVE_CHAT] Create error", error as Error, { context: "live-chat-api" });
    return NextResponse.json({ error: tr(lang, "Không thể tạo phiên chat.", "Could not start the chat.") }, { status: 500 });
  }
}

// ─── GET: Danh sách chats (admin) / phiên đang mở của tôi ────

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = Number(session.user.id);

    // Customer: resume the current active chat after a reload
    if (req.nextUrl.searchParams.get("mine") === "1") {
      await closeIdleChats(userId).catch(err =>
        logger.error("[LIVE_CHAT] Idle close error", err as Error, { context: "live-chat-api" })
      );
      const active = await getUserActiveChat(userId);
      return NextResponse.json({ chat: active ? { id: active.chatId, status: active.status } : null });
    }

    // Check admin role (from DB, not the session token)
    if (!isAdminRole(await getUserRole(userId))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Abandoned chats (no activity for 24 h) do not stay OPEN forever
    await closeIdleChats().catch(err =>
      logger.error("[LIVE_CHAT] Idle close error", err as Error, { context: "live-chat-api" })
    );

    const status = req.nextUrl.searchParams.get("status") || undefined;
    const idParam = req.nextUrl.searchParams.get("id");
    const onlyId = idParam ? Number(idParam) : NaN;
    const limit = Math.min(Number(req.nextUrl.searchParams.get("limit")) || 50, 100);

    const chats = await prisma.livechat.findMany({
      where: Number.isInteger(onlyId) && onlyId > 0 ? { id: onlyId } : status ? { status } : undefined,
      include: {
        user: { select: { name: true, email: true } },
        admin: { select: { name: true } },
        messages: {
          orderBy: { id: "desc" },
          take: 1,
          select: { content: true, createdAt: true, senderType: true },
        },
      },
      orderBy: { updatedAt: "desc" },
      take: limit,
    });

    // Unread customer messages in every active chat (for the per-tab badges)
    const activeUnread = await prisma.livechatmessage.groupBy({
      by: ["chatId"],
      where: { isRead: false, senderType: "USER", chat: { status: { in: ["OPEN", "ASSIGNED"] } } },
      _count: { id: true },
    });
    const unreadMap = new Map(activeUnread.map(u => [u.chatId, u._count.id]));

    // Closed chats in this page can still carry unread messages
    const missingIds = chats.filter(c => !unreadMap.has(c.id)).map(c => c.id);
    if (missingIds.length > 0) {
      const extra = await prisma.livechatmessage.groupBy({
        by: ["chatId"],
        where: { chatId: { in: missingIds }, isRead: false, senderType: "USER" },
        _count: { id: true },
      });
      for (const u of extra) unreadMap.set(u.chatId, u._count.id);
    }

    const unreadByStatus = { OPEN: 0, ASSIGNED: 0, assignedToMe: 0 };
    if (activeUnread.length > 0) {
      const activeChats = await prisma.livechat.findMany({
        where: { id: { in: activeUnread.map(u => u.chatId) } },
        select: { id: true, status: true, adminId: true },
      });
      for (const c of activeChats) {
        const n = unreadMap.get(c.id) ?? 0;
        if (c.status === "OPEN") unreadByStatus.OPEN += n;
        if (c.status === "ASSIGNED") unreadByStatus.ASSIGNED += n;
        if (c.adminId === userId) unreadByStatus.assignedToMe += n;
      }
    }

    const result = chats.map(chat => ({
      id: chat.id,
      userId: chat.userId,
      userName: chat.user?.name ?? "Khách",
      userEmail: chat.user?.email ?? "",
      adminId: chat.adminId,
      adminName: chat.admin?.name ?? null,
      status: chat.status,
      subject: chat.subject,
      lastMessage: chat.messages[0]?.content ?? "",
      lastMessageAt: chat.messages[0]?.createdAt?.toISOString() ?? chat.createdAt.toISOString(),
      lastSenderType: chat.messages[0]?.senderType ?? "USER",
      unreadCount: unreadMap.get(chat.id) ?? 0,
      createdAt: chat.createdAt.toISOString(),
    }));

    return NextResponse.json({ chats: result, unreadByStatus, currentAdminId: userId });
  } catch (error) {
    logger.error("[LIVE_CHAT] List error", error as Error, { context: "live-chat-api" });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
