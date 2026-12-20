/**
 * LIKEFOOD - Live Chat management API (admin)
 * PATCH → assign / close
 * (Messages are read through /api/live-chat/[id]/messages, which checks ownership.)
 * Copyright (c) 2026 LIKEFOOD Team
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";
import {
  assignAdmin,
  closeChat,
  getUserRole,
  isAdminRole,
  LIVE_CHAT_ERROR,
} from "@/lib/chat/live-chat-service";
import { getRequestLanguage, tr } from "@/lib/i18n/server";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// PATCH — Quản lý chat (assign admin, close)
export async function PATCH(req: NextRequest, context: RouteParams) {
  const lang = getRequestLanguage(req);
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: tr(lang, "Bạn chưa đăng nhập", "Unauthorized") }, { status: 401 });
    }

    const adminId = Number(session.user.id);
    if (!isAdminRole(await getUserRole(adminId))) {
      return NextResponse.json({ error: tr(lang, "Bạn không có quyền thực hiện thao tác này", "Forbidden") }, { status: 403 });
    }

    const { id } = await context.params;
    const chatId = Number(id);
    if (!Number.isInteger(chatId) || chatId <= 0) {
      return NextResponse.json({ error: tr(lang, "Mã phiên chat không hợp lệ", "Invalid chat ID") }, { status: 400 });
    }

    const body = await req.json().catch(() => ({}));
    const { action } = (body ?? {}) as { action?: unknown };

    if (action === "assign") {
      const assigned = await assignAdmin(chatId, adminId);
      if (!assigned) {
        return NextResponse.json({
          error: tr(lang, "Chỉ nhận xử lý được phiên đang chờ (có thể đã được nhận hoặc đã đóng).", "Only waiting chats can be assigned (it may already be assigned or closed)."),
          code: LIVE_CHAT_ERROR.NOT_OPEN,
        }, { status: 409 });
      }
      return NextResponse.json({ success: true, action: "assigned", status: "ASSIGNED" });
    }

    if (action === "close") {
      await closeChat(chatId, "staff");
      return NextResponse.json({ success: true, action: "closed", status: "CLOSED" });
    }

    return NextResponse.json({ error: tr(lang, "Thao tác không hợp lệ", "Invalid action") }, { status: 400 });
  } catch (error) {
    logger.error("[LIVE_CHAT_MSG_API] PATCH error", error as Error, { context: "live-chat-id-api" });
    return NextResponse.json({ error: tr(lang, "Lỗi máy chủ", "Internal server error") }, { status: 500 });
  }
}
