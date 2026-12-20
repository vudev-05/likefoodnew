"use client";

/**
 * LIKEFOOD - Contact Launcher
 * Floating contact button (bottom-left) that opens a short stack of contact
 * channels. Same size, radius, shadow and bottom offset as the AI chat
 * launcher on the right, so both read as one family.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DEFAULT_CONTACT, telHref } from "@/lib/contact-defaults";
import { useLanguage } from "@/lib/i18n/context";
import { DURATION, EASE_OUT } from "@/lib/motion";
import { LAUNCHER_BOTTOM, LAUNCHER_SHAPE, useFloatingVisibility } from "@/components/chat/useFloatingVisibility";

/* ── SVG Icons (app-authentic style) ─────────────────── */

function ZaloIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-6 w-6" fill="none">
      <rect width="48" height="48" rx="12" fill="#0068FF" />
      <path d="M13 16h11.5l-9 12H28" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M31 16v12" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M35 28a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" stroke="#fff" strokeWidth="2.2" fill="none" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-6 w-6" fill="none">
      <circle cx="24" cy="24" r="22" fill="#25D366" />
      <path d="M34.6 13.4a14.8 14.8 0 0 0-23.5 17.7L10 36l5.1-1.3a14.8 14.8 0 0 0 19.5-19.3Z" fill="#25D366" />
      <path d="M34.6 13.4a14.8 14.8 0 0 0-23.5 17.7L10 36l5.1-1.3a14.8 14.8 0 0 0 19.5-19.3Z" fill="none" stroke="#fff" strokeWidth="1.5" />
      <path d="M20 17.6c-.3-.7-.7-.7-.9-.7h-.8a1.5 1.5 0 0 0-1.1.5c-.4.4-1.4 1.4-1.4 3.4s1.4 3.9 1.6 4.2c.2.2 2.8 4.4 6.8 6 3.4 1.3 4 1 4.7.9s2.3-.9 2.6-1.8.3-1.7.2-1.8c-.1-.2-.4-.3-.8-.5s-2.3-1.1-2.7-1.3-.6-.2-.9.2-.9 1.2-1.2 1.5-.4.3-.8.1a10.4 10.4 0 0 1-4.8-4.2c-.4-.6 0-.7.3-1.3.1-.2.3-.5.4-.7a.8.8 0 0 0 .1-.6c-.1-.2-.9-2.2-1.1-2.9Z" fill="#fff" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-6 w-6" fill="none">
      <circle cx="24" cy="24" r="22" fill="#FF3B30" />
      <path d="M19.5 14.3c-.4-1-1.2-1-1.6-1h-1.2C15.7 13.3 14 15 14 17.8c0 2.6 2 5.3 2.3 5.6.3.4 3.8 6 9.3 8.2 4.5 1.8 5.4 1.4 6.4 1.3s3.2-1.3 3.7-2.6c.4-1.2.4-2.3.3-2.5-.2-.2-.6-.4-1.2-.7s-3.2-1.6-3.7-1.8c-.5-.2-.8-.2-1.2.3-.4.4-1.4 1.7-1.7 2.1-.3.3-.6.4-1.2.1a15.6 15.6 0 0 1-6.5-5.6c-.5-.8.5-.8 1.4-2.5.2-.3.1-.6 0-.8-.1-.2-1.2-2.8-1.6-3.9Z" fill="#fff" />
    </svg>
  );
}

function GmailIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-6 w-6" fill="none">
      <circle cx="24" cy="24" r="22" fill="#EA4335" />
      <rect x="11" y="15" width="26" height="18" rx="2" fill="#fff" />
      <path d="M11 17l13 9 13-9" stroke="#EA4335" strokeWidth="2" strokeLinejoin="round" fill="none" />
      <path d="M11 33l8-6M37 33l-8-6" stroke="#EA4335" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-6 w-6" fill="none">
      <circle cx="24" cy="24" r="22" fill="#2AABEE" />
      <path d="M12.5 23.7l20-8.4c.9-.3 1.7.2 1.4 1.3l-3.4 16c-.2 1-.9 1.2-1.8.8l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.2 9.2-8.3c.4-.4-.1-.5-.6-.2L18 26l-4.8-1.5c-1-.3-1-.9.3-1.4l-.1.6Z" fill="#fff" />
    </svg>
  );
}

/* ── Contact data ─────────────────────────────────────── */

const CONTACTS = [
  {
    label: "Zalo",
    href: "https://zalo.me/2804992156309691044",
    Icon: ZaloIcon,
    ringColor: "#0068FF",
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/14023158105",
    Icon: WhatsAppIcon,
    ringColor: "#25D366",
  },
  {
    label: "Hotline",
    href: telHref(DEFAULT_CONTACT.phone),
    Icon: PhoneIcon,
    ringColor: "#FF3B30",
  },
  {
    label: "Gmail",
    href: "mailto:support@likefood.shop",
    Icon: GmailIcon,
    ringColor: "#EA4335",
  },
  {
    label: "Telegram",
    href: "https://t.me/likefood_support",
    Icon: TelegramIcon,
    ringColor: "#2AABEE",
  },
];

/* ── Component ────────────────────────────────────────── */

export default function ContactLauncher() {
  const { isVietnamese } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const { visible } = useFloatingVisibility(400);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = useCallback((restoreFocus = false) => {
    setIsOpen(false);
    if (restoreFocus) buttonRef.current?.focus({ preventScroll: true });
  }, []);

  // Collapse when the launcher scrolls away
  useEffect(() => {
    if (!visible) setIsOpen(false);
  }, [visible]);

  // Close when clicking outside / pressing Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close();
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(true);
    };
    document.addEventListener("click", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, close]);

  const toggleLabel = isOpen
    ? (isVietnamese ? "Đóng liên hệ" : "Close contact options")
    : (isVietnamese ? "Mở liên hệ" : "Contact us");

  return (
        <motion.div
          ref={rootRef}
          data-contact-launcher
          initial={false}
          animate={visible ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.9, y: 8 }}
          transition={{ duration: DURATION.base, ease: EASE_OUT }}
          style={{ pointerEvents: visible ? "auto" : "none" }}
          aria-hidden={!visible}
          className={`fixed left-3 z-[90] flex flex-col items-center lg:left-6 ${LAUNCHER_BOTTOM}`}
        >
          {/* Contact channels */}
          <AnimatePresence>
            {isOpen && (
              <motion.ul
                id="likefood-contact-list"
                className="mb-3 flex flex-col-reverse items-center gap-2.5"
                aria-label={isVietnamese ? "Kênh liên hệ" : "Contact channels"}
              >
                {CONTACTS.map((contact, index) => (
                  <motion.li
                    key={contact.label}
                    initial={{ opacity: 0, y: 8, scale: 0.9 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      transition: { duration: DURATION.base, ease: EASE_OUT, delay: index * 0.04 },
                    }}
                    exit={{
                      opacity: 0,
                      y: 6,
                      scale: 0.9,
                      transition: { duration: DURATION.fast, ease: EASE_OUT, delay: (CONTACTS.length - 1 - index) * 0.02 },
                    }}
                    className="group relative"
                  >
                    <a
                      href={contact.href}
                      target={contact.href.startsWith("tel:") || contact.href.startsWith("mailto:") ? "_self" : "_blank"}
                      rel="noreferrer"
                      aria-label={contact.label}
                      onClick={() => close()}
                      className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-white shadow-md shadow-slate-900/10 ring-1 ring-black/5 transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30"
                    >
                      <contact.Icon />
                    </a>
                    {/* Label */}
                    <span className="pointer-events-none absolute left-[calc(100%+8px)] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-medium text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
                      {contact.label}
                    </span>
                  </motion.li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>

          {/* Main toggle button */}
          <button
            ref={buttonRef}
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            tabIndex={visible ? 0 : -1}
            aria-expanded={isOpen}
            aria-controls="likefood-contact-list"
            aria-label={toggleLabel}
            title={toggleLabel}
            className={`${LAUNCHER_SHAPE} ${isOpen
              ? "bg-slate-900 text-white hover:bg-slate-800"
              : "bg-white text-primary hover:bg-emerald-50"
              }`}
          >
            <AnimatePresence initial={false} mode="wait">
            <motion.span
              key={isOpen ? "close" : "phone"}
              className="flex"
              initial={{ opacity: 0, rotate: isOpen ? -45 : 0, scale: 0.8 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: isOpen ? 0 : 45, scale: 0.8 }}
              transition={{ duration: DURATION.fast, ease: EASE_OUT }}
            >
              {isOpen ? (
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              )}
            </motion.span>
            </AnimatePresence>
          </button>
        </motion.div>
  );
}
