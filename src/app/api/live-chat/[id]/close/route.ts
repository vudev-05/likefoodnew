/**
 * LIKEFOOD - Close Live Chat API
 * POST → Đóng phiên chat (chủ phiên hoặc admin)
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";
import prisma from "@/lib/prisma";
import { closeChat, getUserRole, isAdminRole } from "@/lib/chat/live-chat-service";
import { getRequestLanguage, tr } from "@/lib/i18n/server";

type RouteParams = { params: Promise<{ id: string }> };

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

    const userId = Number(session.user.id);

    const chat = await prisma.livechat.findUnique({
      where: { id: chatId },
      select: { userId: true, status: true },
    });

    if (!chat) {
      return NextResponse.json({ error: tr(lang, "Không tìm thấy phiên chat", "Chat not found") }, { status: 404 });
    }

    // Check permissions. The chat owner always closes as the customer (even if they are an admin).
    const isOwner = chat.userId === userId;
    const isAdmin = isAdminRole(await getUserRole(userId));
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: tr(lang, "Bạn không có quyền thực hiện thao tác này", "Forbidden") }, { status: 403 });
    }
    const closedBy = isOwner ? "customer" : "staff";

    if (chat.status === "CLOSED") {
      return NextResponse.json({ message: tr(lang, "Chat đã đóng rồi.", "This chat is already closed."), status: "CLOSED", alreadyClosed: true });
    }

    // Closes once and adds the system message (concurrent closes add a single message)
    await closeChat(chatId, closedBy);

    return NextResponse.json({ message: tr(lang, "Phiên chat đã đóng.", "Chat closed."), status: "CLOSED", closedBy });
  } catch (error) {
    logger.error("[LIVE_CHAT] Close error", error as Error, { context: "live-chat-id-close-api" });
    return NextResponse.json({ error: tr(lang, "Không thể đóng chat.", "Could not close the chat.") }, { status: 500 });
  }
}
