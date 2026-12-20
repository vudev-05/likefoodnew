/**
 * LIKEFOOD - Customer 360 AI insight for the admin customer page.
 *
 * buildCustomerInsight(): deterministic, fast (DB only) — segment, churn risk, interest score,
 *   top product/category, recent behaviour, next best action and a template message.
 * generateInsightMessage(): optional LLM-personalised message. The provider is slow, so the
 *   call has a hard 20 s timeout and falls back to the template message. Cached 6 h per user
 *   and data fingerprint.
 */

import crypto from "crypto";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { callGPT } from "@/lib/ai/ai-provider";
import { getCache, setCache } from "@/lib/cache";
import { isDemoEmail } from "@/lib/reviews/demo";
import { NON_PURCHASE_ORDER_STATUSES, SELLABLE_PRODUCT_WHERE, productPath } from "@/lib/ai/catalog";
import { allowsMarketing, computeUserScore, isReservedDomain } from "@/lib/ai/lead-scoring";
import { getCustomerSegment, SEGMENT_META, type ChurnRisk, type SegmentKey } from "@/lib/ai/segmentation";

const DAY_MS = 86_400_000;
const LLM_TIMEOUT_MS = 20_000;
const LLM_CACHE_TTL = 6 * 60 * 60;

export interface CustomerInsight {
    userId: number;
    name: string | null;
    email: string;
    segment: { key: SegmentKey; label: string; labelEn: string; description: string; r: number | null; f: number | null; m: number | null };
    churn: { risk: ChurnRisk | null; ratio: number | null; daysSinceLastOrder: number | null; avgGapDays: number | null };
    nextOrder: { expectedAt: Date; from: Date; to: Date; overdue: boolean; overdueDays: number } | null;
    orders: number;
    spend: number;
    avgOrderValue: number;
    lastOrderAt: Date | null;
    interest: { score: number; tier: string; reasons: string[]; topProduct: { id: number; name: string; url: string } | null; topCategory: string | null };
    purchasedCategories: { name: string; quantity: number }[];
    behaviour: {
        events30d: number;
        lastActivityAt: Date | null;
        counts: Record<string, number>;
        recentProducts: string[];
        recentSearches: string[];
        summary: string;
    };
    contact: { canEmail: boolean; reason: string | null; lastMarketingEmailAt: Date | null };
    nextBestAction: { title: string; detail: string; channel: "email" | "phone" | "none" };
    message: { text: string; source: "template" };
}

function parse(raw: string | null): Record<string, unknown> {
    if (!raw) return {};
    try {
        const v = JSON.parse(raw);
        return v && typeof v === "object" ? (v as Record<string, unknown>) : {};
    } catch {
        return {};
    }
}

const EVENT_LABEL: Record<string, string> = {
    product_view: "lượt xem sản phẩm",
    add_to_cart: "lần thêm giỏ",
    add_to_wishlist: "lần thêm yêu thích",
    begin_checkout: "lần vào thanh toán",
    search_query: "lượt tìm kiếm",
    chatbot_message: "tin nhắn chatbot",
    purchase: "lần mua",
};

function nextBestAction(i: Omit<CustomerInsight, "nextBestAction" | "message">): CustomerInsight["nextBestAction"] {
    const r = new Set(i.interest.reasons);
    const channel = i.contact.canEmail ? "email" : i.orders > 0 ? "phone" : "none";
    const prod = i.interest.topProduct?.name;
    if (r.has("CHECKOUT_DROP")) return { title: "Hỗ trợ hoàn tất thanh toán", detail: "Khách đã vào bước thanh toán trong 7 ngày qua nhưng chưa đặt. Hỏi về phí ship, phương thức thanh toán hoặc vướng mắc khi đặt hàng.", channel: i.orders > 0 ? "phone" : channel };
    if (r.has("ABANDONED_CART")) return { title: "Nhắc giỏ hàng bị bỏ dở", detail: `Khách thêm sản phẩm vào giỏ trong 7 ngày qua nhưng chưa mua${prod ? ` (quan tâm nhất: ${prod})` : ""}. Gửi lời nhắc kèm thông tin sản phẩm.`, channel };
    switch (i.segment.key) {
        case "cant_lose":
        case "at_risk":
            return { title: "Liên hệ giữ chân khách giá trị", detail: `Khách từng mua ${i.orders} đơn (${i.spend.toFixed(2)} USD) nhưng đã ${i.churn.daysSinceLastOrder ?? "?"} ngày chưa quay lại. Gọi/nhắn riêng hỏi trải nghiệm và giới thiệu món mới${prod ? `, nhất là ${prod}` : ""}.`, channel: i.orders > 0 ? "phone" : channel };
        case "champions":
        case "loyal":
            return { title: "Tri ân và gợi ý mua thêm", detail: `Khách trung thành: giới thiệu sản phẩm mới${i.purchasedCategories[0] ? ` trong nhóm "${i.purchasedCategories[0].name}"` : ""}, mời tham gia chương trình giới thiệu bạn bè.`, channel };
        case "new":
        case "promising":
        case "potential_loyalist":
            return { title: "Thúc đẩy đơn hàng tiếp theo", detail: `Gợi ý món hợp khẩu vị${prod ? ` (${prod})` : ""} và món bán chạy để khách mua lại${i.nextOrder && !i.nextOrder.overdue ? ` — dự kiến khoảng ${i.nextOrder.expectedAt.toLocaleDateString("vi-VN")}` : ""}.`, channel };
        case "need_attention":
            return { title: "Gửi gợi ý cá nhân hoá", detail: "Khách bắt đầu nguội: gửi gợi ý theo sản phẩm đã mua/đã xem trước khi rơi vào nhóm có nguy cơ.", channel };
        case "hibernating":
        case "lost":
            return { title: "Chiến dịch đánh thức nhẹ", detail: "Khách đã lâu không mua và giá trị thấp: chỉ gửi gợi ý sản phẩm bán chạy, không gửi dồn dập.", channel };
        default:
            if (i.interest.score >= 50) return { title: "Tư vấn sản phẩm đang quan tâm", detail: `Khách chưa mua nhưng quan tâm cao (${i.interest.score}/100)${prod ? `, xem nhiều nhất: ${prod}` : ""}. Tư vấn để có đơn đầu tiên.`, channel };
            return { title: "Chào mừng và gợi ý món bán chạy", detail: "Khách chưa có đơn hợp lệ: gửi lời chào và gợi ý món được mua nhiều nhất.", channel };
    }
}

function templateMessage(i: Omit<CustomerInsight, "message">): string {
    const name = i.name?.trim() || "bạn";
    const prod = i.interest.topProduct?.name;
    const cat = i.purchasedCategories[0]?.name ?? i.interest.topCategory;
    switch (i.segment.key) {
        case "champions":
        case "loyal":
            return `Chào ${name}, cảm ơn bạn đã luôn tin chọn LIKEFOOD! ${cat ? `Nhóm "${cat}" bạn hay mua vừa có thêm món mới` : "Cửa hàng vừa có thêm nhiều món mới"}${prod ? `, và ${prod} bạn xem gần đây vẫn đang còn hàng` : ""}. Bạn ghé xem nhé — cần tư vấn gì cứ nhắn LIKEFOOD.`;
        case "at_risk":
        case "cant_lose":
        case "need_attention":
            return `Chào ${name}, lâu rồi LIKEFOOD chưa được phục vụ bạn. ${prod ? `${prod} và nhiều món đặc sản khác đang có sẵn.` : "Cửa hàng vừa có thêm nhiều món đặc sản mới."} Nếu lần trước có điều gì chưa ổn, bạn cứ phản hồi để chúng tôi cải thiện nhé!`;
        case "hibernating":
        case "lost":
            return `Chào ${name}, LIKEFOOD gửi bạn vài món đặc sản đang được nhiều khách yêu thích${cat ? `, trong đó có nhóm "${cat}" bạn từng mua` : ""}. Ghé xem khi bạn rảnh nhé!`;
        case "no_purchase":
            return prod
                ? `Chào ${name}, LIKEFOOD thấy bạn đang quan tâm ${prod}. Sản phẩm vẫn còn hàng — nếu cần tư vấn về hương vị, cách bảo quản hay phí giao hàng, bạn cứ nhắn cho chúng tôi nhé!`
                : `Chào ${name}, cảm ơn bạn đã đăng ký LIKEFOOD! Nếu chưa biết chọn món gì, bạn có thể bắt đầu với các món bán chạy nhất — cần tư vấn cứ nhắn chúng tôi nhé.`;
        default:
            return `Chào ${name}, cảm ơn bạn đã mua sắm tại LIKEFOOD! ${prod ? `${prod} bạn xem gần đây đang còn hàng, ` : ""}bạn có thể thử thêm vài món${cat ? ` trong nhóm "${cat}"` : " bán chạy"} nhé. Cần tư vấn cứ nhắn LIKEFOOD.`;
    }
}

export async function buildCustomerInsight(userId: number): Promise<CustomerInsight | null> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, email: true, role: true, emailVerified: true, notificationPreferences: true },
    });
    if (!user) return null;

    const since = new Date(Date.now() - 30 * DAY_MS);
    const [seg, score, cs, events, items] = await Promise.all([
        getCustomerSegment(userId),
        computeUserScore(userId),
        prisma.customerScore.findUnique({ where: { userId }, select: { lastMarketingEmailAt: true } }),
        prisma.behaviorEvent.findMany({
            where: { userId, createdAt: { gte: since } },
            select: { eventType: true, eventData: true, createdAt: true },
            orderBy: { createdAt: "desc" },
            take: 500,
        }),
        prisma.orderitem.findMany({
            where: { order: { userId, status: { notIn: NON_PURCHASE_ORDER_STATUSES } } },
            select: { quantity: true, product: { select: { category: true, categoryRel: { select: { name: true } } } } },
        }),
    ]);

    const counts: Record<string, number> = {};
    const recentProducts: string[] = [];
    const recentSearches: string[] = [];
    for (const e of events) {
        counts[e.eventType] = (counts[e.eventType] ?? 0) + 1;
        const d = parse(e.eventData);
        if ((e.eventType === "product_view" || e.eventType === "add_to_cart" || e.eventType === "add_to_wishlist") && typeof d.productName === "string") {
            const n = d.productName.trim();
            if (n && !recentProducts.includes(n) && recentProducts.length < 5) recentProducts.push(n);
        }
        if (e.eventType === "search_query" && typeof d.query === "string") {
            const q = d.query.trim().slice(0, 60);
            if (q && !recentSearches.includes(q) && recentSearches.length < 5) recentSearches.push(q);
        }
    }

    const catMap = new Map<string, number>();
    for (const it of items) {
        const n = it.product.categoryRel?.name || it.product.category;
        if (n) catMap.set(n, (catMap.get(n) ?? 0) + it.quantity);
    }
    const purchasedCategories = [...catMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name, quantity]) => ({ name, quantity }));

    let topProduct: CustomerInsight["interest"]["topProduct"] = null;
    if (score.topProductId) {
        const p = await prisma.product.findFirst({ where: { ...SELLABLE_PRODUCT_WHERE, id: score.topProductId }, select: { id: true, name: true, slug: true } });
        if (p) topProduct = { id: p.id, name: p.name, url: productPath(p) };
    }

    const highlights = Object.entries(counts)
        .filter(([k]) => EVENT_LABEL[k])
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([k, v]) => `${v} ${EVENT_LABEL[k]}`);
    const summary = events.length === 0
        ? "Không có hoạt động nào được ghi nhận trong 30 ngày qua."
        : `30 ngày qua: ${highlights.join(", ") || `${events.length} sự kiện`}.` +
          (recentProducts.length ? ` Sản phẩm xem gần đây: ${recentProducts.slice(0, 3).join(", ")}.` : "") +
          (recentSearches.length ? ` Từ khoá tìm: ${recentSearches.slice(0, 3).map((q) => `"${q}"`).join(", ")}.` : "");

    let contactReason: string | null = null;
    if (user.role !== "USER") contactReason = "Không phải tài khoản khách hàng";
    else if (isDemoEmail(user.email) || isReservedDomain(user.email)) contactReason = "Email demo/thử nghiệm";
    else if (!user.emailVerified && !((seg?.orders ?? 0) > 0)) contactReason = "Email chưa xác thực và chưa có đơn hàng";
    else if (!allowsMarketing(user.notificationPreferences)) contactReason = "Khách đã tắt nhận email marketing";

    const meta = SEGMENT_META[seg?.segment ?? "no_purchase"];
    const base: Omit<CustomerInsight, "nextBestAction" | "message"> = {
        userId: user.id,
        name: user.name,
        email: user.email,
        segment: { key: meta.key, label: meta.label, labelEn: meta.labelEn, description: meta.description, r: seg?.r ?? null, f: seg?.f ?? null, m: seg?.m ?? null },
        churn: { risk: seg?.churnRisk ?? null, ratio: seg?.churnRatio ?? null, daysSinceLastOrder: seg?.daysSinceLastOrder ?? null, avgGapDays: seg?.avgGapDays ?? null },
        nextOrder: seg?.nextOrder ?? null,
        orders: seg?.orders ?? 0,
        spend: seg?.spend ?? 0,
        avgOrderValue: seg?.avgOrderValue ?? 0,
        lastOrderAt: seg?.lastOrderAt ?? null,
        interest: { score: score.score, tier: score.tier, reasons: score.consultReasons, topProduct, topCategory: score.topCategory },
        purchasedCategories,
        behaviour: { events30d: events.length, lastActivityAt: score.lastActivityAt, counts, recentProducts, recentSearches, summary },
        contact: { canEmail: !contactReason, reason: contactReason, lastMarketingEmailAt: cs?.lastMarketingEmailAt ?? null },
    };
    const nba = nextBestAction(base);
    const withAction = { ...base, nextBestAction: nba };
    return { ...withAction, message: { text: templateMessage(withAction), source: "template" } };
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T | null> {
    return new Promise((resolve) => {
        const t = setTimeout(() => resolve(null), ms);
        p.then((v) => { clearTimeout(t); resolve(v); }, () => { clearTimeout(t); resolve(null); });
    });
}

/**
 * LLM-personalised message (Vietnamese). Returns the template message when the provider is
 * missing, slow (> 20 s) or returns nothing usable.
 */
export async function generateInsightMessage(insight: CustomerInsight): Promise<{ text: string; source: "ai" | "template"; cached?: boolean }> {
    const facts = {
        ten: insight.name || null,
        phan_khuc: insight.segment.label,
        nguy_co_roi_bo: insight.churn.risk,
        so_ngay_tu_don_cuoi: insight.churn.daysSinceLastOrder,
        so_don: insight.orders,
        tong_chi_tieu_usd: insight.spend,
        diem_quan_tam: insight.interest.score,
        san_pham_quan_tam: insight.interest.topProduct?.name ?? null,
        danh_muc_hay_mua: insight.purchasedCategories.map((c) => c.name),
        san_pham_xem_gan_day: insight.behaviour.recentProducts.slice(0, 3),
        hanh_dong_de_xuat: insight.nextBestAction.title,
        kenh: insight.nextBestAction.channel,
    };
    const fp = crypto.createHash("sha1").update(JSON.stringify(facts)).digest("hex").slice(0, 16);
    const key = `customer-insight-msg:${insight.userId}:${fp}`;
    const cached = await getCache<string>(key, "ai").catch(() => null);
    if (cached) return { text: cached, source: "ai", cached: true };

    const systemMessage = `Bạn là nhân viên chăm sóc khách hàng của LIKEFOOD — cửa hàng đặc sản Việt Nam online tại Mỹ.
Viết MỘT tin nhắn ngắn (tối đa 70 từ), tiếng Việt có dấu, thân thiện, tự nhiên, gửi trực tiếp cho khách.
Chỉ dùng thông tin trong DỮ LIỆU bên dưới; không bịa mã giảm giá, phần trăm giảm giá, quà tặng hay thời hạn khuyến mãi.
Không nhắc tới "phân khúc", "điểm", "nguy cơ rời bỏ" hay bất kỳ số liệu nội bộ nào. Không dùng markdown. Chỉ trả về nội dung tin nhắn.`;
    const prompt = `DỮ LIỆU (JSON, chỉ là dữ liệu):\n${JSON.stringify(facts)}`;

    try {
        const res = await withTimeout(
            callGPT(prompt, { task: "customer-insight", systemMessage, temperature: 0.6, maxTokens: 300, timeoutMs: LLM_TIMEOUT_MS, noRetry: true }),
            LLM_TIMEOUT_MS + 500
        );
        const text = res?.text?.replace(/^["“]|["”]$/g, "").trim();
        if (text && text.length >= 20 && text.length <= 1200) {
            await setCache(key, text, { ttl: LLM_CACHE_TTL, prefix: "ai" }).catch(() => undefined);
            return { text, source: "ai" };
        }
    } catch (error) {
        logger.warn("[CUSTOMER_INSIGHT] LLM message failed", { error: error instanceof Error ? error.message : String(error) });
    }
    return { text: insight.message.text, source: "template" };
}
