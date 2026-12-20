/**
 * LIKEFOOD - Segment campaign email (pure builder: subject + HTML, no sending).
 * Combined Vietnamese + English (customer language is unknown for batch campaigns).
 */

import { escapeHtml } from "@/lib/text-utils";
import type { MailContent } from "@/lib/email/templates";

export interface CampaignProduct {
    name: string;
    nameEn?: string | null;
    url: string;
    image?: string | null;
    price: number;
    listPrice?: number | null;
}

export interface SegmentCampaignData {
    segment: string;
    customerName?: string | null;
    products: CampaignProduct[];
    shopUrl: string;
    unsubscribeUrl: string;
}

type Copy = { subject: string; heading: (n: string) => string; intro: string; button: string; picks: string };

const VI: Record<string, Copy> = {
    champions: { subject: "Cảm ơn bạn đã luôn đồng hành cùng LIKEFOOD", heading: (n) => `Cảm ơn ${n || "bạn"} rất nhiều!`, intro: "Bạn là một trong những khách hàng thân thiết nhất của LIKEFOOD. Đây là vài món mới và món được yêu thích chúng tôi nghĩ bạn sẽ thích.", button: "Khám phá ngay", picks: "Dành riêng cho bạn" },
    loyal: { subject: "Gợi ý món ngon dành cho khách quen", heading: (n) => `Chào ${n || "bạn"}, có món mới cho bạn`, intro: "Cảm ơn bạn đã mua sắm đều đặn tại LIKEFOOD. Đây là những món hợp với khẩu vị bạn đã chọn trước đây.", button: "Xem gợi ý", picks: "Có thể bạn sẽ thích" },
    potential_loyalist: { subject: "Thêm vài món ngon hợp khẩu vị của bạn", heading: (n) => `Chào ${n || "bạn"}!`, intro: "Dựa trên những gì bạn đã mua, LIKEFOOD chọn thêm vài món đặc sản bạn có thể thích.", button: "Xem gợi ý", picks: "Gợi ý cho bạn" },
    new: { subject: "Chào mừng bạn đến với LIKEFOOD — món ngon nên thử", heading: (n) => `Chào mừng ${n || "bạn"}!`, intro: "Cảm ơn bạn đã đặt đơn đầu tiên. Đây là những món đặc sản bán chạy nhất mà khách LIKEFOOD hay mua lại.", button: "Mua sắm tiếp", picks: "Món bán chạy" },
    promising: { subject: "Món đặc sản bạn có thể thích", heading: (n) => `Chào ${n || "bạn"}!`, intro: "LIKEFOOD chọn vài món ngon được nhiều khách yêu thích, gửi bạn tham khảo.", button: "Xem ngay", picks: "Gợi ý cho bạn" },
    need_attention: { subject: "Lâu rồi chưa gặp — có món mới cho bạn", heading: (n) => `${n || "Bạn"} ơi, LIKEFOOD nhớ bạn!`, intro: "Đã một thời gian bạn chưa ghé. Đây là vài món chúng tôi nghĩ bạn sẽ thích.", button: "Ghé LIKEFOOD", picks: "Chọn riêng cho bạn" },
    at_risk: { subject: "LIKEFOOD nhớ bạn — xem món mới nhé", heading: (n) => `${n || "Bạn"} ơi, lâu rồi không gặp!`, intro: "Cảm ơn bạn đã từng tin chọn LIKEFOOD. Chúng tôi vừa có thêm nhiều món mới — mời bạn ghé xem.", button: "Xem món mới", picks: "Có thể bạn sẽ thích" },
    cant_lose: { subject: "LIKEFOOD rất mong được phục vụ bạn lần nữa", heading: (n) => `${n || "Bạn"} thân mến,`, intro: "Bạn là khách hàng rất quan trọng với LIKEFOOD. Nếu lần trước có điều gì chưa ổn, chỉ cần trả lời email này — chúng tôi luôn lắng nghe.", button: "Ghé LIKEFOOD", picks: "Món bạn có thể thích" },
    hibernating: { subject: "Đặc sản đang được yêu thích tại LIKEFOOD", heading: (n) => `Chào ${n || "bạn"}!`, intro: "Gửi bạn vài món đặc sản đang được nhiều khách chọn mua.", button: "Xem ngay", picks: "Đang được yêu thích" },
    lost: { subject: "Có gì mới ở LIKEFOOD?", heading: (n) => `Chào ${n || "bạn"}!`, intro: "Đã lâu bạn chưa ghé LIKEFOOD. Đây là vài món đang bán chạy, biết đâu bạn thích.", button: "Ghé xem", picks: "Đang bán chạy" },
    no_purchase: { subject: "Món ngon nên thử đầu tiên tại LIKEFOOD", heading: (n) => `Chào ${n || "bạn"}!`, intro: "Cảm ơn bạn đã tạo tài khoản LIKEFOOD. Nếu chưa biết bắt đầu từ đâu, đây là những món được khách mua nhiều nhất.", button: "Bắt đầu mua sắm", picks: "Món bán chạy" },
};

const EN: Record<string, Copy> = {
    champions: { subject: "Thank you for being with LIKEFOOD", heading: (n) => `Thank you so much${n ? `, ${n}` : ""}!`, intro: "You are one of our most loyal customers. Here are a few new and favourite items we think you'll love.", button: "Explore now", picks: "Picked for you" },
    loyal: { subject: "Picks for our regular customers", heading: (n) => `Hi ${n || "there"}, something new for you`, intro: "Thanks for shopping with LIKEFOOD regularly. These match the flavours you chose before.", button: "See picks", picks: "You may like" },
    potential_loyalist: { subject: "A few more treats that match your taste", heading: (n) => `Hi ${n || "there"}!`, intro: "Based on what you bought, we picked a few more specialties you may enjoy.", button: "See picks", picks: "Picked for you" },
    new: { subject: "Welcome to LIKEFOOD — what to try next", heading: (n) => `Welcome${n ? `, ${n}` : ""}!`, intro: "Thanks for your first order. These best sellers are what LIKEFOOD customers buy again most often.", button: "Keep shopping", picks: "Best sellers" },
    promising: { subject: "Specialties you might like", heading: (n) => `Hi ${n || "there"}!`, intro: "A few customer favourites from LIKEFOOD, for your inspiration.", button: "Shop now", picks: "Picked for you" },
    need_attention: { subject: "It's been a while — something new for you", heading: (n) => `${n || "Hi"}, we miss you!`, intro: "It's been some time since your last visit. Here are a few items we think you'll like.", button: "Visit LIKEFOOD", picks: "Picked for you" },
    at_risk: { subject: "We miss you — see what's new", heading: (n) => `${n || "Hi"}, long time no see!`, intro: "Thanks for choosing LIKEFOOD before. We have many new items — come take a look.", button: "See what's new", picks: "You may like" },
    cant_lose: { subject: "We'd love to serve you again", heading: (n) => `Dear ${n || "customer"},`, intro: "You matter a lot to LIKEFOOD. If anything went wrong last time, just reply to this email — we're listening.", button: "Visit LIKEFOOD", picks: "You may like" },
    hibernating: { subject: "Popular specialties at LIKEFOOD", heading: (n) => `Hi ${n || "there"}!`, intro: "A few specialties many customers are choosing right now.", button: "Shop now", picks: "Popular now" },
    lost: { subject: "What's new at LIKEFOOD?", heading: (n) => `Hi ${n || "there"}!`, intro: "It's been a long time. Here are some best sellers you may like.", button: "Take a look", picks: "Best sellers" },
    no_purchase: { subject: "The best first picks at LIKEFOOD", heading: (n) => `Hi ${n || "there"}!`, intro: "Thanks for creating a LIKEFOOD account. Not sure where to start? These are our most popular items.", button: "Start shopping", picks: "Best sellers" },
};

const money = (n: number) => `$${n.toFixed(2)}`;

function section(c: Copy, en: boolean, data: SegmentCampaignData): string {
    const name = data.customerName ? escapeHtml(data.customerName) : "";
    const rows = data.products
        .map((p) => {
            const label = escapeHtml((en && p.nameEn) || p.name);
            const img = p.image
                ? `<img src="${escapeHtml(p.image)}" alt="" width="64" height="64" style="width:64px;height:64px;object-fit:cover;border-radius:8px;display:block;" />`
                : "";
            const sale = p.listPrice != null && p.listPrice > p.price
                ? ` <span style="color:#9ca3af;text-decoration:line-through;font-weight:normal;font-size:12px;">${money(p.listPrice)}</span>`
                : "";
            return `
                    <tr>
                        <td style="padding:8px 0;width:72px;vertical-align:middle;">${img}</td>
                        <td style="padding:8px;vertical-align:middle;"><a href="${escapeHtml(p.url)}" style="color:#111827;font-weight:600;font-size:14px;text-decoration:none;">${label}</a></td>
                        <td style="padding:8px 0;text-align:right;color:#111827;font-weight:bold;font-size:14px;vertical-align:middle;white-space:nowrap;">${money(p.price)}${sale}</td>
                    </tr>`;
        })
        .join("");
    const unsub = en
        ? `You received this email because you have a LIKEFOOD account. <a href="${escapeHtml(data.unsubscribeUrl)}" style="color:#6b7280;">Unsubscribe</a>`
        : `Bạn nhận email này vì có tài khoản LIKEFOOD. <a href="${escapeHtml(data.unsubscribeUrl)}" style="color:#6b7280;">Hủy đăng ký</a>`;
    return `
                <h2 style="color:#111827;margin-top:0;margin-bottom:8px;">${c.heading(name)}</h2>
                <p style="color:#4b5563;margin-top:0;margin-bottom:16px;">${c.intro}</p>
                ${rows ? `<p style="color:#111827;font-weight:bold;margin:0 0 4px;">${c.picks}</p>
                <table role="presentation" style="width:100%;border-collapse:collapse;border-top:1px solid #f0f0f0;margin-bottom:16px;">${rows}
                </table>` : ""}
                <p style="margin:16px 0 24px;"><a href="${escapeHtml(data.shopUrl)}" style="display:inline-block;background:#10b981;color:#fff;padding:12px 24px;border-radius:12px;font-weight:bold;text-decoration:none;">${c.button}</a></p>
                <p style="color:#9ca3af;font-size:12px;margin-top:24px;">${unsub}</p>`;
}

export function buildSegmentCampaignEmail(data: SegmentCampaignData): MailContent {
    const vi = VI[data.segment] ?? VI.promising;
    const en = EN[data.segment] ?? EN.promising;
    return {
        subject: `${vi.subject} / ${en.subject}`.slice(0, 250),
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; padding: 24px; border: 1px solid #e1e1e1; border-radius: 12px;">
                ${section(vi, false, data)}
                <hr style="border: none; border-top: 1px dashed #d1d5db; margin: 32px 0 8px;" />
                <p style="text-align: center; color: #9ca3af; font-size: 11px; letter-spacing: 2px; margin: 0 0 24px;">ENGLISH VERSION</p>
                ${section(en, true, data)}
            </div>
        `,
    };
}
