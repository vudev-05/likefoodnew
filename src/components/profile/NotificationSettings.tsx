"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Notification & marketing preferences (profile page).
 *
 * Email promotions and SMS promotions are saved on the server
 * (/api/user/marketing-preferences) so the AI marketing respects them.
 * SMS promotions are opt-in and need a real phone number on the account.
 * In-app notifications stay a local (browser) preference.
 */

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Bell, Mail, MessageSquare, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/lib/i18n/context";

interface NotificationSettingsProps {
    notificationPrefs: {
        email: boolean;
        inApp: boolean;
    };
    onPrefChange: (key: "email" | "inApp", value: boolean) => void;
}

interface MarketingPrefs {
    emailMarketing: boolean;
    smsMarketing: boolean;
    phone: string | null;
    phoneValid: boolean;
    smsConsentAt: string | null;
}

function Toggle({ on, busy, onClick, label }: { on: boolean; busy?: boolean; onClick: () => void; label: string }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-label={label}
            disabled={busy}
            onClick={onClick}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-150 disabled:opacity-60 ${on ? "bg-primary" : "bg-slate-300"}`}
        >
            <span className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${on ? "translate-x-5" : "translate-x-0"}`} />
        </button>
    );
}

export function NotificationSettings({ notificationPrefs, onPrefChange }: NotificationSettingsProps) {
    const { language } = useLanguage();
    const vi = language === "vi";
    const [prefs, setPrefs] = useState<MarketingPrefs | null>(null);
    const [saving, setSaving] = useState<"email" | "sms" | null>(null);

    useEffect(() => {
        let cancelled = false;
        fetch("/api/user/marketing-preferences")
            .then((r) => (r.ok ? r.json() : null))
            .then((d: MarketingPrefs | null) => { if (!cancelled && d) setPrefs(d); })
            .catch(() => {});
        return () => { cancelled = true; };
    }, []);

    const save = async (key: "email" | "sms", value: boolean) => {
        setSaving(key);
        try {
            const res = await fetch("/api/user/marketing-preferences", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(key === "email" ? { emailMarketing: value } : { smsMarketing: value }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                toast.error(data.error || (vi ? "Không lưu được tùy chọn" : "Could not save preferences"));
                return;
            }
            setPrefs(data as MarketingPrefs);
            if (key === "email") onPrefChange("email", value);
            toast.success(vi ? "Đã lưu tùy chọn" : "Preferences saved");
        } finally {
            setSaving(null);
        }
    };

    const row = "flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4";

    return (
        <Card className="rounded-2xl border border-slate-100 shadow-sm">
            <CardContent className="p-5 md:p-6">
                <h2 className="mb-5 flex items-center gap-3 text-lg font-extrabold uppercase tracking-wide text-slate-800 md:text-xl">
                    <Bell className="h-5 w-5 text-primary" />
                    {vi ? "Tùy chọn thông báo" : "Notification Preferences"}
                </h2>
                <div className="space-y-3">
                    {/* Email promotions (server) */}
                    <div className={row}>
                        <div className="flex items-start gap-3">
                            <Mail className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                            <div>
                                <p className="text-sm font-bold text-slate-900">{vi ? "Email khuyến mãi & gợi ý sản phẩm" : "Promotional & recommendation emails"}</p>
                                <p className="text-sm text-slate-500">
                                    {vi
                                        ? "Ưu đãi, flash sale và sản phẩm bạn quan tâm. Email về đơn hàng luôn được gửi."
                                        : "Deals, flash sales and products you are interested in. Order emails are always sent."}
                                </p>
                            </div>
                        </div>
                        {prefs ? (
                            <Toggle
                                on={prefs.emailMarketing}
                                busy={saving === "email"}
                                label={vi ? "Email khuyến mãi" : "Promotional emails"}
                                onClick={() => save("email", !prefs.emailMarketing)}
                            />
                        ) : (
                            <Loader2 className="h-5 w-5 animate-spin text-slate-300" />
                        )}
                    </div>

                    {/* SMS promotions (server, opt-in) */}
                    <div className={row}>
                        <div className="flex items-start gap-3">
                            <MessageSquare className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                            <div>
                                <p className="text-sm font-bold text-slate-900">{vi ? "SMS khuyến mãi" : "Promotional SMS"}</p>
                                <p className="text-sm text-slate-500">
                                    {vi
                                        ? "Đồng ý nhận tin nhắn ưu đãi từ LIKEFOOD (tối đa vài tin mỗi tháng). Có thể tốn phí tin nhắn theo nhà mạng. Trả lời STOP để ngừng."
                                        : "I agree to receive promotional texts from LIKEFOOD (a few per month at most). Msg & data rates may apply. Reply STOP to opt out."}
                                </p>
                                {prefs && !prefs.phoneValid && (
                                    <p className="mt-1 text-xs font-medium text-amber-600">
                                        {vi ? "Cần cập nhật số điện thoại hợp lệ ở mục Thông tin cá nhân trước khi bật." : "Add a valid phone number in your profile first."}
                                    </p>
                                )}
                                {prefs?.smsMarketing && prefs.smsConsentAt && (
                                    <p className="mt-1 text-xs text-slate-400">
                                        {vi ? "Đã đồng ý lúc " : "Consented on "}
                                        {new Date(prefs.smsConsentAt).toLocaleString(vi ? "vi-VN" : "en-US")}
                                    </p>
                                )}
                            </div>
                        </div>
                        {prefs ? (
                            <Toggle
                                on={prefs.smsMarketing}
                                busy={saving === "sms"}
                                label={vi ? "SMS khuyến mãi" : "Promotional SMS"}
                                onClick={() => save("sms", !prefs.smsMarketing)}
                            />
                        ) : (
                            <Loader2 className="h-5 w-5 animate-spin text-slate-300" />
                        )}
                    </div>

                    {/* In-app (local) */}
                    <div className={row}>
                        <div className="flex items-start gap-3">
                            <Bell className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                            <div>
                                <p className="text-sm font-bold text-slate-900">{vi ? "Thông báo trong ứng dụng" : "In-app notifications"}</p>
                                <p className="text-sm text-slate-500">{vi ? "Hiển thị thông báo trong trang Thông báo" : "Show notifications on the Notifications page"}</p>
                            </div>
                        </div>
                        <Toggle
                            on={notificationPrefs.inApp}
                            label={vi ? "Thông báo trong ứng dụng" : "In-app notifications"}
                            onClick={() => onPrefChange("inApp", !notificationPrefs.inApp)}
                        />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
