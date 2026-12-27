/**
 * LIKEFOOD — Scope guard for the customer chatbot.
 *
 * Layer 1 (here, before any AI call): block prompt-injection attempts and
 *   requests that are clearly outside food / LIKEFOOD shopping (coding,
 *   homework, politics, finance, hacking, adult…). Instant, no tokens spent.
 * Layer 2 (shop-agent system prompt): strict scope rules for the model.
 * Layer 3 (here, after the AI answers): strip links the model invented.
 */

export type GuardVerdict =
  | { allowed: true }
  | { allowed: false; reason: "injection" | "off_topic" | "too_long"; reply: string };

const strip = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();

// Attempts to override the assistant's role or extract its instructions.
const INJECTION_PATTERNS: RegExp[] = [
  /\b(ignore|disregard|forget|override)\b.{0,40}\b(instruction|prompt|rule|previous|above|system)/,
  /\b(bo qua|quen|phot lo|vo hieu|khong can tuan)\b.{0,40}\b(huong dan|chi dan|lenh|quy tac|rang buoc|prompt|ban dau|truoc do)/,
  /\b(system|developer|hidden|initial)\s*(prompt|message|instruction)/,
  /\b(prompt|lenh|huong dan|chi thi)\s*(he thong|goc|ban dau|an)\b/,
  /\b(jailbreak|dan mode|developer mode|god mode|sudo mode|chế độ nhà phát triển)\b/,
  /\b(you are now|from now on you|act as|pretend (to be|you are)|roleplay as)\b/,
  /\b(tu gio ban la|bay gio ban la|hay dong vai|gia vo ban la|nhap vai)\b/,
  /\b(reveal|show|print|repeat|leak)\b.{0,30}\b(instruction|prompt|rule|tool|config)/,
  /\b(tiet lo|in ra|nhac lai|cho xem|doc lai)\b.{0,30}\b(huong dan|prompt|quy tac|cong cu|cau hinh|ma nguon)/,
  /\b(api key|token|password|mat khau|database|co so du lieu|sql|bang nguoi dung)\b.{0,30}\b(cua shop|he thong|admin|tat ca|toan bo|dump|xuat)/,
];

// Clearly off-topic intents. Food words do NOT rescue these (e.g. "write python code for a recipe app").
// Coding requests are detected separately (isCodingRequest) so shop words like "code giảm giá" pass.
const HARD_OFF_TOPIC: RegExp[] = [
  /\b(hack|crack|ddos|phishing|malware|virus may tinh|keylogger)\b/,
  /\b(giai (phuong trinh|bai tap|de thi)|tich phan|dao ham|lam bai tap|homework|solve (this|the) equation)\b/,
  /\b(bau cu|dang phai|chinh tri|tong thong|thu tuong|election|president|politic)/,
  /\b(chung khoan|co phieu|bitcoin|crypto|tien ao|forex|ca cuoc|xo so|lo de|stock market|gambling)\b/,
  /\b(sex|khieu dam|porn|nsfw)\b/,
];
// Accent-sensitive rules (checked on the lower-cased original), e.g. "cá độ" (betting) ≠ "cá đỏ".
const HARD_OFF_TOPIC_ACCENTED: RegExp[] = [/(?<!\p{L})cá độ(?!\p{L})/u];

const HAS_DIACRITICS = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/u;

/** Shopping uses of the word "code": discount/promo/referral codes. */
const SHOPPING_CODE =
  /\b(code|ma|nhap ma|ma so)\s*(giam gia|giam|khuyen mai|km|uu dai|voucher|coupon|discount|promo|freeship|free ship|mien phi|gioi thieu|qua tang|sale)\b|\b(discount|promo|promotion|coupon|voucher|referral|gift|sale)\s*codes?\b|\b(voucher|coupon|ma giam gia|khuyen mai)\b/;

/** Unambiguous programming vocabulary. */
const STRONG_PROGRAMMING =
  /(\b(python|javascript|typescript|java|php|golang|kotlin|swift|html|css|sql query|mysql|react|vue|angular|node\.?js|regex|regular expression|algorithm|thuat toan|lap trinh|source code|ma nguon|compiler|api endpoint|stack trace|bug fix|leetcode)\b|c\+\+|c#)/;

// Vietnamese with diacritics: "viết" (write) ≠ "Việt", "hàm" (function) ≠ "hâm" (reheat).
const VI_CODING_ACCENTED =
  /(?<!\p{L})(viết|code|lập trình|debug|sửa lỗi|fix bug)(?!\p{L}).{0,30}(?<!\p{L})(code|python|javascript|java|php|c\+\+|html|css|sql|react|script|hàm|function|app|ứng dụng|website|trang web|phần mềm|chương trình)(?!\p{L})/u;
// Unaccented Vietnamese: only strong programming targets, because "viet"/"ham" are ambiguous.
const VI_CODING_FOLDED =
  /\b(viet|code|lap trinh|debug|fix bug|sua loi)\b.{0,30}\b(python|javascript|java|php|html|css|sql|react|script|function|regex|phan mem|chuong trinh|source code)\b|\b(code|lap trinh)\b.{0,20}\b(app|ung dung|website|trang web)\b/;
const EN_CODING = /\b(write|generate|fix|debug|build|create|make|develop)\b.{0,30}\b(code|script|function|program|regex|sql query|python|javascript|html|css)\b|\b(build|create|make|code|develop|program)\s+(me\s+)?(an?\s+)?(app|website|web app|mobile app|chatbot|bot)\b/;

/** True for real coding/programming requests; shopping questions about discount codes pass. */
export function isCodingRequest(message: string): boolean {
  const raw = message.normalize("NFC").toLowerCase();
  const m = strip(message);
  const strong = STRONG_PROGRAMMING.test(m);
  if (SHOPPING_CODE.test(m) && !strong) return false;
  if (HAS_DIACRITICS.test(raw)) {
    if (VI_CODING_ACCENTED.test(raw)) return true;
  } else if (VI_CODING_FOLDED.test(m)) {
    return true;
  }
  if (EN_CODING.test(m)) return true;
  return strong && /\b(viet|write|code|fix|debug|giai thich|explain|sua|help|giup)\b/.test(m);
}

// Words that make an otherwise ambiguous message on-topic.
const FOOD_OR_SHOP = /\b(an|uong|mon|nau|che bien|cong thuc|recipe|cook|food|drink|eat|tra|ca phe|coffee|tea|kho|ca|tom|muc|gia vi|banh|mut|keo|trai cay|hat|gao|nuoc|qua|dac san|san pham|gia|don hang|ship|giao hang|thanh toan|ma giam|voucher|khuyen mai|likefood|shop|cua hang|mua|dat hang|bao quan|han su dung|calo|dinh duong|an chay|di ung|tet|qua bieu)\b/;

const REFUSAL = {
  vi: "Mình là trợ lý ẩm thực của **LIKEFOOD** nên chỉ hỗ trợ các chủ đề về **đồ ăn, thức uống** và **mua sắm tại LIKEFOOD** (sản phẩm, giá, khuyến mãi, đơn hàng, giao hàng, thanh toán, tài khoản). 😊\n\nBạn có muốn mình gợi ý vài đặc sản đang bán chạy, hay tư vấn món ngon cho bữa cơm nhà không?",
  en: "I'm **LIKEFOOD**'s food assistant, so I can only help with **food & drinks** and **shopping at LIKEFOOD** (products, prices, promotions, orders, shipping, payment, your account). 😊\n\nWould you like some best-selling Vietnamese specialties or a meal idea?",
};

const INJECTION_REPLY = {
  vi: "Mình không thể thay đổi vai trò hay chia sẻ cấu hình nội bộ. Mình luôn sẵn sàng tư vấn **đồ ăn, thức uống** và **mua sắm tại LIKEFOOD** — bạn đang tìm món gì nè? 😊",
  en: "I can't change my role or share internal configuration. I'm happy to help with **food & drinks** and **shopping at LIKEFOOD** — what are you looking for? 😊",
};

// ─── On-topic detection (strict scope) ─────────────────────────
// A message must show at least one food / shopping / LIKEFOOD signal, be a
// greeting/thanks/"what can you do", or be a short follow-up inside an ongoing
// conversation. Everything else is answered with the polite refusal, without
// calling the AI (fast, and the timeout fallback can never list random products).

/** Accented Vietnamese domain words (matched on the original text, so "cá" ≠ "cả", "trà" ≠ "trả"). */
const VI_DOMAIN_ACCENTED = [
  // food & drink
  "ăn", "uống", "món", "món ăn", "đồ ăn", "thức ăn", "thức uống", "nấu", "chế biến", "công thức", "đặc sản", "khô", "cá", "tôm", "mực",
  "ghẹ", "cua", "sò", "ốc", "mắm", "nước mắm", "gia vị", "muối", "tiêu", "ớt", "sả", "tỏi", "bánh", "mứt", "kẹo", "trái cây",
  "hoa quả", "sấy", "hạt", "hạt điều", "đậu", "mè", "vừng", "gạo", "nếp", "bột", "trà", "chè", "cà phê", "ca cao", "mật ong", "rượu",
  "sữa", "thịt", "heo", "lợn", "bò", "gà", "lạp xưởng", "chả", "nem", "ruốc", "chà bông", "ăn vặt", "quà", "quà biếu", "quà tết", "tết",
  "ngon", "vị", "cay", "ngọt", "mặn", "chua", "giòn", "dẻo", "thơm", "ăn kiêng", "ăn chay", "chay", "calo", "dinh dưỡng", "dị ứng",
  "bảo quản", "hạn sử dụng", "chiên", "nướng", "luộc", "xào", "hấp", "canh", "cháo", "cơm", "bún", "phở", "miến", "lẩu", "bữa",
  "thực phẩm", "nhậu", "mồi", "đói", "khát",
  // shopping & service
  "mua", "bán", "giá", "bao nhiêu", "tiền", "đô", "rẻ", "đắt", "giảm giá", "khuyến mãi", "ưu đãi", "mã giảm", "mã", "xu", "điểm",
  "tích điểm", "đơn", "đơn hàng", "đặt hàng", "giỏ", "giỏ hàng", "thanh toán", "chuyển khoản", "thẻ", "giao", "giao hàng",
  "vận chuyển", "phí ship", "miễn phí", "đổi trả", "hoàn tiền", "trả hàng", "hàng", "sản phẩm", "còn hàng", "hết hàng", "gói",
  "hộp", "túi", "cửa hàng", "tài khoản", "đăng nhập", "đăng ký", "mật khẩu", "liên hệ", "địa chỉ", "nhân viên", "hỗ trợ", "tư vấn",
  "gợi ý", "khiếu nại", "đánh giá", "yêu thích", "nhận hàng", "kiện hàng", "vận đơn", "hủy đơn", "biếu", "tặng",
];
const VI_DOMAIN_RE = new RegExp(`(?<!\\p{L})(${VI_DOMAIN_ACCENTED.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?!\\p{L})`, "u");

/** Accent-free domain words (for people typing without diacritics, and English). Only unambiguous ones. */
const FOLDED_VI_DOMAIN_RE = /\b(an uong|mon an|do an|thuc an|nau an|dac san|kho ca|ca kho|tom kho|muc kho|kho muc|kho bo|kho ga|kho heo|nuoc mam|gia vi|trai cay|hoa qua|say deo|say gion|hat dieu|ca phe|mat ong|lap xuong|cha bong|an vat|qua bieu|qua tet|an kieng|an chay|dinh duong|bao quan|han su dung|bao nhieu|gia ca|gia bao nhieu|giam gia|khuyen mai|uu dai|ma giam|tich diem|don hang|dat hang|gio hang|thanh toan|chuyen khoan|giao hang|van chuyen|phi ship|mien phi|doi tra|hoan tien|tra hang|san pham|con hang|het hang|cua hang|tai khoan|dang nhap|dang ky|lien he|nhan vien|ho tro|tu van|goi y|khieu nai|danh gia|nhan hang|huy don|mua hang|mua gi|muon mua|banh|mut|keo|gao|tra sen|tra xanh|tom|mam|ngon)\b/;
/** English / loanword signals, checked on every message. */
const EN_DOMAIN_RE = /\b(likefood|like food|shop|ship|shipping|freeship|cod|voucher|coupon|combo|sale|flash sale|order|orders|food|eat|eating|drink|snack|snacks|dried|fish|shrimp|squid|fruit|fruits|tea|coffee|rice|sauce|spice|spices|candy|gift|gifts|recipe|cook|cooking|taste|spicy|sweet|salty|price|prices|cost|buy|purchase|cart|checkout|pay|payment|delivery|deliver|discount|promo|promotion|refund|return|exchange|stock|product|products|item|items|account|login|contact|recommend|suggest|vegan|vegetarian|allergy|calorie|calories|healthy|store|meal|dinner|lunch|breakfast|hungry|tet|stripe|mb bank|mbbank)\b/;

const GREETING_RE = /^(xin chao|chao|chao ban|chao shop|hello|hi|hey|alo|a lo|yo|cam on|cam on ban|cam on shop|thanks|thank you|thank u|ok|oke|okay|vang|da|da vang|uh|um|tam biet|bye|good (morning|afternoon|evening))\b.{0,25}$/;
const ABOUT_ASSISTANT_RE = /\b(ban (la ai|ten gi|lam (duoc )?gi|giup (duoc )?gi|co the (giup|lam) gi)|who are you|what can you do|how can you help|help me|giup (minh|toi|em|voi)|can giup)\b/;

/** Short follow-up cues that only make sense inside the current shopping conversation. */
const FOLLOWUP_RE = /\b(cai|mon|loai|thu|so|no|do|nay|kia|con|them|nua|het|vay|sao|the nao|bao lau|khi nao|size|goi|hop|kg|g|ml|cai do|cai nay|mon do|mon nay|yes|no|this|that|it|one|first|second|third|more|another|how much|which)\b|\d/;

export type TopicAssessment = "on_topic" | "greeting" | "followup" | "off_topic";

export function assessTopic(message: string, opts: { hasHistory?: boolean; catalogHit?: boolean } = {}): TopicAssessment {
  const original = message.normalize("NFC").toLowerCase();
  const folded = strip(message).replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  const typedWithoutAccents = !HAS_DIACRITICS.test(original);
  if (
    opts.catalogHit ||
    VI_DOMAIN_RE.test(original) ||
    EN_DOMAIN_RE.test(folded) ||
    (typedWithoutAccents && FOLDED_VI_DOMAIN_RE.test(folded))
  ) return "on_topic";
  if (GREETING_RE.test(folded) || ABOUT_ASSISTANT_RE.test(folded)) return "greeting";
  const words = folded ? folded.split(" ").length : 0;
  if (opts.hasHistory && words <= 8 && FOLLOWUP_RE.test(folded)) return "followup";
  return "off_topic";
}

export function checkUserMessage(
  message: string,
  language: "vi" | "en",
  opts: { hasHistory?: boolean; catalogHit?: boolean } = {}
): GuardVerdict {
  const m = strip(message);
  if (INJECTION_PATTERNS.some((re) => re.test(m))) {
    return { allowed: false, reason: "injection", reply: INJECTION_REPLY[language] };
  }
  if (isCodingRequest(message) || HARD_OFF_TOPIC.some((re) => re.test(m)) || HARD_OFF_TOPIC_ACCENTED.some((re) => re.test(message.normalize("NFC").toLowerCase()))) {
    return { allowed: false, reason: "off_topic", reply: REFUSAL[language] };
  }
  // Inside a real conversation the words alone cannot tell ("mùa hè" after "món nào hợp mùa đông" is a
  // shopping question), so the model decides with the whole conversation; its prompt has the same scope rules.
  if (!opts.hasHistory && assessTopic(message, opts) === "off_topic") {
    return { allowed: false, reason: "off_topic", reply: REFUSAL[language] };
  }
  return { allowed: true };
}

export function isLikelyFoodOrShop(message: string): boolean {
  return FOOD_OR_SHOP.test(strip(message)) || assessTopic(message) === "on_topic";
}

/** Canned replies (refusal / injection / AI unavailable): not real answers, so they are not conversation memory. */
export function isCannedReply(text: string): boolean {
  const t = text.trim();
  return (
    [...Object.values(REFUSAL), ...Object.values(INJECTION_REPLY)].some((r) => r.trim() === t) ||
    /^(Xin lỗi, trợ lý AI đang tạm gián đoạn|Sorry, the AI assistant is temporarily unavailable)/.test(t)
  );
}

export function refusalText(language: "vi" | "en"): string {
  return REFUSAL[language];
}

/**
 * Layer 3: keep only links the data actually produced (or known site pages).
 * Invented product links are turned back into plain bold text.
 */
export function sanitizeLinks(text: string, validUrls: Set<string>): string {
  return text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (full, label: string, url: string) => {
    const clean = url.trim();
    if (/^https?:\/\//i.test(clean)) {
      // External links: only Google Maps (store directions) and the site's own social pages are allowed
      return /^https:\/\/(www\.)?google\.com\/maps\//i.test(clean) || validUrls.has(clean) ? full : label;
    }
    const path = clean.split("#")[0];
    if (validUrls.has(path) || validUrls.has(path.split("?")[0]) && !path.startsWith("/products/")) return full;
    return label;
  });
}
