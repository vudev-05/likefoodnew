/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";

type NotificationType = "order" | "promo" | "system";

interface CreateNotificationParams {
    userId: number;
    type: NotificationType;
    title: string;
    message: string;
    /** English versions (shown when the customer browses in English) */
    titleEn?: string;
    messageEn?: string;
    link?: string;
}

export async function createNotification(params: CreateNotificationParams) {
    const { userId, type, title, message, titleEn, messageEn, link } = params;

    try {
        const notification = await prisma.notification.create({
            data: {
                userId,
                type,
                title,
                message,
                titleEn: titleEn || null,
                messageEn: messageEn || null,
                link,
                isRead: false,
            },
        });
        return notification;
    } catch (error) {
        logger.error("Error creating notification", error as Error, { context: "notifications" });
        return null;
    }
}

export async function createOrderNotification(
    userId: number,
    orderId: number,
    status: string,
    total?: number
) {
    const code = String(orderId).slice(-8).toUpperCase();
    const statusMessagesEn: Record<string, { title: string; message: string }> = {
        PENDING: { title: "Order placed", message: `Your order #${code} has been placed successfully${total ? `. Total: $${total.toFixed(2)}` : ""}.` },
        CONFIRMED: { title: "Order confirmed", message: `Order #${code} has been confirmed and is being prepared.` },
        PROCESSING: { title: "Order being prepared", message: `Order #${code} is being packed for delivery.` },
        SHIPPING: { title: "Order on the way", message: `Order #${code} is on its way to you.` },
        DELIVERED: { title: "Order delivered", message: `Order #${code} has been delivered.` },
        COMPLETED: { title: "Order completed", message: `Order #${code} is complete. Thank you!` },
        CANCELLED: { title: "Order cancelled", message: `Order #${code} has been cancelled.` },
        REFUNDED: { title: "Order refunded", message: `The refund for order #${code} has been processed.` },
    };
    const statusInfoEn = statusMessagesEn[status] || { title: "Order update", message: `Order #${code} has a new status.` };

    const statusMessages: Record<string, { title: string; message: string }> = {
        PENDING: {
            title: "Đơn hàng đã được đặt",
            message: `Đơn hàng #${String(orderId).slice(-8).toUpperCase()} của bạn đã được đặt thành công${total ? `. Tổng tiền: $${total.toFixed(2)}` : ""}.`,
        },
        CONFIRMED: {
            title: "Đơn hàng đã xác nhận",
            message: `Đơn hàng #${String(orderId).slice(-8).toUpperCase()} đã được xác nhận và đang chuẩn bị.`,
        },
        PROCESSING: {
            title: "Đơn hàng đang chuẩn bị",
            message: `Đơn hàng #${String(orderId).slice(-8).toUpperCase()} đang được đóng gói để giao cho bạn.`,
        },
        SHIPPING: {
            title: "Đơn hàng đang giao",
            message: `Đơn hàng #${String(orderId).slice(-8).toUpperCase()} đang trên đường giao đến bạn.`,
        },
        DELIVERED: {
            title: "Đơn hàng đã giao",
            message: `Đơn hàng #${String(orderId).slice(-8).toUpperCase()} đã được giao thành công.`,
        },
        COMPLETED: {
            title: "Đơn hàng hoàn thành",
            message: `Đơn hàng #${String(orderId).slice(-8).toUpperCase()} đã hoàn tất. Cảm ơn bạn!`,
        },
        CANCELLED: {
            title: "Đơn hàng đã hủy",
            message: `Đơn hàng #${String(orderId).slice(-8).toUpperCase()} đã bị hủy.`,
        },
        REFUNDED: {
            title: "Đơn hàng đã hoàn tiền",
            message: `Khoản hoàn tiền cho đơn hàng #${String(orderId).slice(-8).toUpperCase()} đã được xử lý.`,
        },
    };

    const statusInfo = statusMessages[status] || {
        title: "Cập nhật đơn hàng",
        message: `Đơn hàng #${String(orderId).slice(-8).toUpperCase()} đã được cập nhật trạng thái.`,
    };

    return createNotification({
        userId,
        type: "order",
        title: statusInfo.title,
        message: statusInfo.message,
        titleEn: statusInfoEn.title,
        messageEn: statusInfoEn.message,
        link: "/profile/orders",
    });
}

export async function createPromoNotification(
    userId: number,
    couponCode: string,
    discount: string,
    expiryDate?: string
) {
    return createNotification({
        userId,
        type: "promo",
        title: `Mã giảm giá mới: ${couponCode}`,
        message: `Chúc mừng! Bạn nhận được mã giảm giá ${discount}${expiryDate ? `. Hạn sử dụng: ${expiryDate}` : ""}.`,
        titleEn: `New voucher: ${couponCode}`,
        messageEn: `Congratulations! You received a ${discount} discount code${expiryDate ? `. Expires: ${expiryDate}` : ""}.`,
        link: "/vouchers",
    });
}

export async function createWelcomeNotification(userId: number) {
    return createNotification({
        userId,
        type: "system",
        title: "Chào mừng đến LIKEFOOD!",
        message: "Cảm ơn bạn đã đăng ký tài khoản. Nhận ngay voucher LIKEFOOD10 giảm 10% cho đơn đầu tiên!",
        titleEn: "Welcome to LIKEFOOD!",
        messageEn: "Thanks for signing up. Use voucher LIKEFOOD10 for 10% off your first order!",
        link: "/vouchers",
    });
}

export async function markNotificationAsRead(notificationId: string) {
    try {
        await prisma.notification.update({
            where: { id: Number(notificationId) },
            data: { isRead: true },
        });
        return true;
    } catch (error) {
        logger.error("Error marking notification as read", error as Error, { context: "notifications" });
        return false;
    }
}

export async function markAllNotificationsAsRead(userId: number) {
    try {
        await prisma.notification.updateMany({
            where: { userId, isRead: false },
            data: { isRead: true },
        });
        return true;
    } catch (error) {
        logger.error("Error marking all notifications as read", error as Error, { context: "notifications" });
        return false;
    }
}

export async function getUnreadCount(userId: number): Promise<number> {
    try {
        return await prisma.notification.count({
            where: { userId, isRead: false },
        });
    } catch (error) {
        logger.error("Error getting unread count", error as Error, { context: "notifications" });
        return 0;
    }
}
