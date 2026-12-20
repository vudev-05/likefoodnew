/**
 * LIKEFOOD — What the website actually offers, written from the source code
 * (checkout, commerce.ts, order state machine, refunds, check-in, referral…).
 * Where marketing text on the site disagrees with the code, this follows the code.
 * Update this file when a feature or policy changes.
 */

import {
  DEFAULT_SHIPPING_FEE_USD,
  EXPRESS_SHIPPING_FEE_USD,
  FREE_SHIPPING_THRESHOLD_USD,
  POINTS_PER_DOLLAR,
  POINTS_TO_DOLLAR_RATIO,
} from "@/lib/commerce";
import { getContactInfo } from "@/lib/contact-info";

const SITE_KNOWLEDGE_TEMPLATE = `
• Cửa hàng: LIKEFOOD bán đặc sản Việt Nam online, giao trong nước Mỹ (50 bang; Hawaii/Alaska có thể thêm 2–3 ngày). Không giao quốc tế. Giá bằng USD. Web có tiếng Việt và tiếng Anh. Không có đơn sỉ riêng, không có dịch vụ gói quà (có thể ghi lời nhắn quà tặng ở ô ghi chú khi thanh toán, tối đa 500 ký tự).
• Danh mục chính: cá khô, tôm & mực khô, trái cây sấy, trà & bánh mứt, gia vị Việt, gạo & nông sản, đồ ăn vặt, đồ uống, đặc sản vùng miền → [Tất cả sản phẩm](/products), [Flash sale](/flash-sale).

ĐẶT HÀNG & THANH TOÁN
• Cần đăng nhập để thanh toán ([Đăng nhập](/login) / [Đăng ký](/register)). Có nút "Mua ngay" cho 1 sản phẩm. Tồn kho được kiểm tra trước khi thanh toán.
• 3 cách thanh toán: (1) Thẻ Visa/Mastercard/AmEx qua Stripe (trang thanh toán bảo mật của Stripe); (2) Chuyển khoản MB Bank bằng mã VietQR — số tiền quy đổi sang VND, nội dung "LIKEFOOD <mã đơn>", có 15 phút để chuyển; (3) Thanh toán khi nhận hàng (COD). Không hỗ trợ PayPal. Số dư ví chưa dùng để thanh toán được.

GIAO HÀNG (theo cách tính ở trang thanh toán)
• Nhận tại cửa hàng (Omaha, NE 68136): miễn phí.
• Standard 3–5 ngày làm việc: $${DEFAULT_SHIPPING_FEE_USD}. Express 1–2 ngày làm việc: $${EXPRESS_SHIPPING_FEE_USD}.
• MIỄN PHÍ mọi hình thức giao khi tiền hàng từ $${FREE_SHIPPING_THRESHOLD_USD} trở lên. (Nếu khách thấy con số khác trên banner, hãy nói mức áp dụng khi thanh toán là $${FREE_SHIPPING_THRESHOLD_USD}.)
• Đơn được chuẩn bị trong ~24 giờ làm việc; đặt sau 15:00 (giờ EST) hoặc cuối tuần sẽ gửi ngày làm việc kế tiếp. Chi tiết: [Chính sách giao hàng](/policies/shipping).

ĐƠN HÀNG
• Xem đơn: [Đơn hàng của tôi](/profile/orders) (cần đăng nhập) — có tiến trình, lịch sử, mã vận đơn & hãng vận chuyển khi đã gửi, hoá đơn. Khách chưa đăng nhập không tra đơn được.
• Trạng thái: PENDING chờ xác nhận → CONFIRMED đã xác nhận → PROCESSING đang đóng gói → SHIPPING đang giao → DELIVERED đã giao → COMPLETED hoàn tất. Ngoài ra CANCELLED (đã huỷ), REFUNDED (đã hoàn tiền). Thẻ Stripe trả xong → CONFIRMED ngay; COD/chuyển khoản chưa xác nhận → PENDING.
• Tự huỷ đơn: được khi đơn ở PENDING, CONFIRMED hoặc PROCESSING (cần nêu lý do) tại trang chi tiết đơn. Huỷ không tự hoàn tiền — đơn đã trả tiền cần liên hệ shop.
• Mua lại: nút "Mua lại" cho đơn DELIVERED/COMPLETED.

ĐỔI TRẢ / HOÀN TIỀN ([Chính sách đổi trả](/policies/return))
• Yêu cầu trong 48 giờ sau khi nhận hàng, kèm ảnh/video mở hộp. Shop phản hồi trong 24 giờ.
• Được hỗ trợ: lỗi nhà sản xuất (hư, hết hạn), hư hỏng khi vận chuyển, giao sai/thiếu, không đúng mô tả. Không áp dụng: không hợp khẩu vị, đã mở/dùng quá 10%, quá 48 giờ, bảo quản sai cách.
• Cách gửi: trang chi tiết đơn → "Yêu cầu hoàn tiền" (chỉ hiện với đơn đã thanh toán và ở trạng thái DELIVERED/COMPLETED). Theo dõi tại [Yêu cầu hoàn tiền](/profile/refunds). Tiền hoàn về phương thức thanh toán ban đầu trong 5–7 ngày làm việc; giao sai/thiếu được gửi bù miễn phí.

XU (ĐIỂM THƯỞNG) — [Lịch sử Xu](/profile/points)
• Tích ${POINTS_PER_DOLLAR} Xu cho mỗi $1 tiền hàng, cộng khi đơn được xác nhận đã thanh toán (thẻ/chuyển khoản).
• Dùng Xu khi thanh toán: ${POINTS_TO_DOLLAR_RATIO} Xu = giảm $1 (bật công tắc dùng Xu ở trang thanh toán).
• Điểm danh mỗi ngày (menu tài khoản hoặc trang [Voucher](/vouchers)): thứ 2–6 +10 Xu, thứ 7 +20 Xu, Chủ nhật +50 Xu.
• Mốc Xu đổi voucher (không trừ Xu, mỗi mốc nhận 1 lần): 200 Xu → giảm $3; 300 Xu → giảm 10% (tối đa $5); 500 Xu → giảm 20% (tối đa $8); 1000 Xu → giảm 40% (tối đa $10).

VOUCHER / MÃ GIẢM GIÁ
• Xem tại [Voucher](/vouchers) và [Ví voucher](/profile/vouchers). Khi thanh toán, voucher tốt nhất đã lưu được tự chọn; có thể chọn voucher khác hoặc nhập mã. Mã có điều kiện đơn tối thiểu / giảm tối đa / hạn dùng — lấy mã đang hiệu lực từ công cụ get_promotions.

GIỚI THIỆU BẠN BÈ — [Giới thiệu](/profile/referrals)
• Bạn mới nhập mã giới thiệu ở ô "Mã giới thiệu" khi [đăng ký](/register).
• Người giới thiệu nhận hoa hồng 3% tiền hàng cho 3 đơn đầu của bạn bè trong 60 ngày (đơn hoàn tất, tối thiểu $50); hoa hồng chờ 14 ngày trước khi dùng được.
• Thưởng mốc: 5 bạn → $3, 10 bạn → $5, 20 bạn → $30, 100 bạn → $50. Rút tối thiểu $20 qua PayPal, Venmo, đổi Xu ($1 = 100 Xu) hoặc đổi voucher.

TÀI KHOẢN — [Tài khoản](/profile)
• Đăng nhập bằng email + mật khẩu, link đăng nhập qua email (hiệu lực 15 phút), hoặc Google. Có xác thực 2 lớp qua mã email. Quên mật khẩu: [Quên mật khẩu](/forgot-password).
• Trong tài khoản: thông tin cá nhân, sổ địa chỉ, [Yêu thích](/profile/wishlist), báo giá giảm, [Thông báo](/notifications), xoá tài khoản.
• Đánh giá sản phẩm: chỉ cho sản phẩm đã mua trong đơn ở trạng thái COMPLETED, mỗi sản phẩm 1 lần, kèm ảnh/video được. Hỏi đáp sản phẩm: cần đăng nhập.

LIÊN HỆ & HỖ TRỢ
• Chat với nhân viên: trong khung chat này bấm "Kết nối nhân viên hỗ trợ" (cần đăng nhập).
• Điện thoại {{CONTACT_PHONE}} · Email {{CONTACT_EMAIL}} · [Trang liên hệ](/contact) · Địa chỉ: {{CONTACT_ADDRESS}}.
• Thông tin khác: [Câu hỏi thường gặp](/faq), [Điều khoản](/policies/terms), [Bảo mật](/policies/privacy), [Giới thiệu LIKEFOOD](/about), [Blog ẩm thực](/posts).
`.trim();

/**
 * Service facts with the shop's contact details from system settings
 * (contact_email / contact_phone / contact_address, see lib/contact-info.ts).
 */
export async function getSiteKnowledge(): Promise<string> {
  const c = await getContactInfo();
  return SITE_KNOWLEDGE_TEMPLATE
    .replace("{{CONTACT_PHONE}}", c.phone)
    .replace("{{CONTACT_EMAIL}}", c.email)
    .replace("{{CONTACT_ADDRESS}}", c.address);
}

/** Every site page the assistant may link to (product links come from tool data). */
export const SITE_PAGE_URLS: string[] = [
  "/", "/products", "/flash-sale", "/vouchers", "/cart", "/checkout", "/login", "/register", "/forgot-password",
  "/profile", "/profile/orders", "/profile/points", "/profile/referrals", "/profile/refunds", "/profile/vouchers",
  "/profile/wishlist", "/notifications", "/orders", "/contact", "/faq", "/about", "/likefood-la-gi", "/posts",
  "/policies", "/policies/shipping", "/policies/return", "/policies/terms", "/policies/privacy",
];
