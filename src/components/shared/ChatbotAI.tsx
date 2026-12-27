"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Smart Hybrid ChatbotAI — AI Chat + Live Chat nhân viên
 * Powered by ChatGPT + Polling realtime
 * Copyright (c) 2026 LIKEFOOD Team
 *
 * UI rules (see src/lib/motion.ts):
 *  - Launcher: 56px bg-primary circle, fades/scales in once after load, no loops.
 *  - Panel: 300 ms EASE_OUT from the launcher corner (desktop) / spring bottom sheet (< 640px).
 *  - Bubbles: popIn only for messages that arrive while the panel is open.
 *  - Only loops: typing dots, streaming caret, "waiting for agent" dot.
 */

import { useEffect, useRef, useState, useCallback, useMemo, type KeyboardEvent, type MouseEvent as ReactMouseEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useChatOpen } from "@/contexts/ChatOpenContext";
import { DEFAULT_CONTACT, telHref } from "@/lib/contact-defaults";
import { analytics } from "@/lib/analytics/sdk";
import { useLanguage } from "@/lib/i18n/context";
import { DURATION, EASE_OUT, popIn } from "@/lib/motion";
import ChatProductCards, { extractProductSlugs } from "@/components/chat/ChatProductCards";
import {
  LAUNCHER_BOTTOM,
  LAUNCHER_SHAPE,
  useFloatingVisibility,
  useIsMobileViewport,
} from "@/components/chat/useFloatingVisibility";
import DOMPurify from "isomorphic-dompurify";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Headphones,
  Minus,
  RotateCcw,
  X,
} from "lucide-react";

/* ─── Types ─── */
interface Message {
  id: number;
  role: "user" | "model";
  content: string;
  timestamp: Date;
  senderType?: "USER" | "ADMIN" | "AI";
  /** Failed request: shows a retry button that re-sends `retryText`. */
  isError?: boolean;
  retryText?: string;
  /** Stable React key when `id` is swapped for the server id (live chat). */
  uiKey?: number;
}

type ChatMode = "ai" | "live";
type LiveChatStatus = "OPEN" | "ASSIGNED" | "CLOSED" | null;

const MAX_MESSAGE_LENGTH = 2000; // same limit as /api/ai/chat/stream
const AI_TIMEOUT_MS = 90_000;

const INITIAL_MESSAGE_VI = {
  id: 1,
  role: "model" as const,
  content:
    "Xin chào! 👋 Mình là **LIKEFOOD AI** — trợ lý ẩm thực thông minh của bạn.\n\n🛒 Gợi ý sản phẩm phù hợp\n📦 Theo dõi đơn hàng\n🎁 Tư vấn combo & quà biếu\n💬 Giải đáp mọi thắc mắc\n\nBạn cần mình giúp gì nào? 😊",
  timestamp: new Date(),
};

const INITIAL_MESSAGE_EN = {
  id: 2,
  role: "model" as const,
  content:
    "Hello! 👋 I'm **LIKEFOOD AI** — your smart food shopping assistant.\n\n🛒 Product recommendations\n📦 Order tracking\n🎁 Gift combos & suggestions\n💬 Answer your questions\n\nHow can I help you today? 😊",
  timestamp: new Date(),
};

const QUICK_REPLIES_VI = [
  { emoji: "🍵", text: "Gợi ý trà & cà phê" },
  { emoji: "🎁", text: "Combo quà biếu" },
  { emoji: "🚚", text: "Phí giao hàng" },
  { emoji: "📦", text: "Theo dõi đơn hàng" },
];

const QUICK_REPLIES_EN = [
  { emoji: "🍵", text: "Tea & Coffee suggestions" },
  { emoji: "🎁", text: "Gift combos" },
  { emoji: "🚚", text: "Shipping fees" },
  { emoji: "📦", text: "Track order" },
];

const STATUS_LINE = /^_[^_]+_$/;

/* ─── Helpers ─── */
function formatTime(date: Date) {
  return date.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function renderMarkdown(text: string) {
  let processedText = text;
  if (typeof window !== "undefined") {
    // Thay thế các tên miền tuyệt đối của likefood bằng origin hiện tại để link hoạt động đúng theo môi trường (localhost, staging, prod...)
    processedText = text.replace(/https?:\/\/(?:www\.)?likefood\.(?:app|com|vn)/gi, window.location.origin);
  }

  const rawHtml = processedText
    // Links: [text](url)
    // Internal links (/products/...) open in the same tab, external ones in a new tab
    .replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, '<a href="$2" class="font-semibold text-emerald-700 underline decoration-emerald-300 underline-offset-2 hover:decoration-emerald-600">$1</a>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" class="font-medium text-emerald-700 underline decoration-emerald-300 underline-offset-2 hover:decoration-emerald-600" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/^#{1,4}\s+(.+)$/gm, '<strong class="font-semibold text-slate-900">$1</strong>')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-slate-900">$1</strong>')
    .replace(/~~(.*?)~~/g, '<s class="text-slate-400">$1</s>')
    .replace(/^_([^_<>]+)_$/gm, '<em class="text-slate-500">$1</em>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>');

  return DOMPurify.sanitize(rawHtml, {
    ALLOWED_TAGS: ['br', 'strong', 'em', 'a', 's'],
    ALLOWED_ATTR: ['class', 'href', 'target', 'rel'],
  });
}

/** Soft blinking caret appended while an answer is streaming (trusted markup, added after sanitising). */
const CARET_HTML =
  '<span aria-hidden="true" class="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[3px] rounded-full bg-emerald-500 animate-pulse motion-reduce:animate-none"></span>';

/* ─── Avatars ─── */
function BotAvatar({ size = "sm" }: { size?: "sm" | "md" }) {
  const dims = size === "sm" ? "h-7 w-7" : "h-9 w-9";
  const imgSize = size === "sm" ? 18 : 24;
  return (
    <div className={`${dims} flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-50 ring-1 ring-emerald-100`}>
      <Image src="/ChatBotAI.png" alt="" width={imgSize} height={imgSize} className="object-contain" />
    </div>
  );
}

function AdminAvatar({ size = "sm" }: { size?: "sm" | "md" }) {
  const dims = size === "sm" ? "h-7 w-7" : "h-9 w-9";
  return (
    <div className={`${dims} flex shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-600 ring-1 ring-sky-100`}>
      <Headphones className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
    </div>
  );
}

/* ─── Typing Indicator (3 dots + optional status text) ─── */
function TypingBubble({ status, isVietnamese }: { status?: string; isVietnamese: boolean }) {
  return (
    <div className="flex items-end gap-2">
      <BotAvatar size="sm" />
      <div
        className="flex min-h-10 items-center gap-2.5 rounded-2xl rounded-bl-md border border-slate-200 bg-white px-3.5 py-2.5"
        role="status"
        aria-label={isVietnamese ? "LIKEFOOD AI đang trả lời" : "LIKEFOOD AI is typing"}
      >
        <span className="flex items-center gap-1" aria-hidden>
          {[0, 0.15, 0.3].map((delay) => (
            <motion.span
              key={delay}
              className="block h-1.5 w-1.5 rounded-full bg-emerald-500"
              animate={{ opacity: [0.35, 1, 0.35], y: [0, -3, 0] }}
              transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut", delay }}
            />
          ))}
        </span>
        {status && <span className="text-[13px] text-slate-500">{status}</span>}
      </div>
    </div>
  );
}

/* ─── Message Bubble ─── */
function MessageBubble({
  message,
  isLast,
  animateIn,
  isStreaming,
  isVietnamese,
  onRetry,
  onProductNavigate,
}: {
  message: Message;
  isLast: boolean;
  animateIn: boolean;
  isStreaming: boolean;
  isVietnamese: boolean;
  onRetry: (message: Message) => void;
  onProductNavigate: () => void;
}) {
  const isModel = message.role === "model";
  const isAdmin = message.senderType === "ADMIN";
  const html = useMemo(
    () => renderMarkdown(message.content) + (isStreaming ? CARET_HTML : ""),
    [message.content, isStreaming]
  );
  const productSlugs = useMemo(
    () => (isModel && !isStreaming && !message.isError ? extractProductSlugs(message.content) : []),
    [isModel, isStreaming, message.isError, message.content]
  );

  const bubbleClass = !isModel
    ? "rounded-br-md bg-primary text-white"
    : message.isError
      ? "rounded-bl-md border border-rose-100 bg-rose-50 text-rose-700"
      : isAdmin
        ? "rounded-bl-md border border-sky-100 bg-sky-50 text-slate-700"
        : "rounded-bl-md border border-slate-200 bg-white text-slate-700";

  return (
    <motion.div
      variants={popIn}
      initial={animateIn ? "hidden" : false}
      animate="show"
      className={`flex items-end gap-2 ${isModel ? "justify-start" : "justify-end"}`}
    >
      {isModel && (isAdmin ? <AdminAvatar size="sm" /> : <BotAvatar size="sm" />)}

      <div className={`group relative min-w-0 ${isModel ? "max-w-[85%]" : "max-w-[80%]"}`}>
        <div className={`rounded-2xl px-3.5 py-2.5 text-sm leading-6 ${bubbleClass}`}>
          {isAdmin && (
            <p className="mb-0.5 text-[11px] font-semibold text-sky-600">
              {isVietnamese ? "Nhân viên LIKEFOOD" : "LIKEFOOD support"}
            </p>
          )}
          <div
            className={`break-words [overflow-wrap:anywhere] ${!isModel ? "[&_a]:text-white [&_a]:decoration-white/60 [&_strong]:text-white" : ""}`}
            dangerouslySetInnerHTML={{ __html: html }}
          />
          {message.isError && message.retryText && (
            <button
              type="button"
              onClick={() => onRetry(message)}
              className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 transition-colors duration-150 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/30"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {isVietnamese ? "Thử lại" : "Retry"}
            </button>
          )}
        </div>

        {productSlugs.length > 0 && (
          <ChatProductCards slugs={productSlugs} isVietnamese={isVietnamese} onNavigate={onProductNavigate} />
        )}

        <div
          className={`mt-1 text-[11px] text-slate-400 transition-opacity duration-150 ${isLast ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            } ${isModel ? "pl-1" : "pr-1 text-right"}`}
        >
          {formatTime(message.timestamp)}
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Waiting for Agent Banner ─── */
function WaitingBanner({ isVietnamese, status }: { isVietnamese: boolean; status: "OPEN" | "ASSIGNED" }) {
  const isAssigned = status === "ASSIGNED";
  const chip =
    "inline-flex h-7 items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 text-[11px] font-medium text-slate-600 transition-colors duration-150 hover:border-emerald-200 hover:text-emerald-700";
  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.base, ease: EASE_OUT }}
      className="shrink-0 border-b border-slate-100 bg-white px-4 py-3"
    >
      <div className="mb-2 flex items-center gap-2">
        <span className="relative flex h-2.5 w-2.5" aria-hidden>
          {!isAssigned && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400 opacity-60 motion-reduce:animate-none" />}
          <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${isAssigned ? "bg-emerald-500" : "bg-sky-500"}`} />
        </span>
        <p className={`text-[13px] font-semibold ${isAssigned ? "text-emerald-700" : "text-sky-700"}`} role="status">
          {isAssigned
            ? (isVietnamese ? "Đã kết nối với nhân viên" : "Connected with support agent")
            : (isVietnamese ? "Vui lòng đợi nhân viên kết nối..." : "Please wait for an agent to connect...")}
        </p>
      </div>

      <p className="mb-2 text-xs text-slate-500">
        {isVietnamese ? "Trong khi đợi, bạn có thể liên hệ qua:" : "While waiting, you can reach us via:"}
      </p>
      <div className="mb-2.5 flex flex-wrap gap-1.5">
        <a href={`mailto:${DEFAULT_CONTACT.email}`} target="_blank" rel="noopener noreferrer" className={chip}>
          <span aria-hidden>✉️</span> Gmail
        </a>
        <a href="https://t.me/tranquocvu3011" target="_blank" rel="noopener noreferrer" className={chip}>
          <span aria-hidden>✈️</span> Telegram
        </a>
        <a href="https://www.facebook.com/vudev05" target="_blank" rel="noopener noreferrer" className={chip}>
          <span aria-hidden>💬</span> Facebook
        </a>
        <a href={telHref(DEFAULT_CONTACT.phone)} className={chip}>
          <span aria-hidden>📞</span> {DEFAULT_CONTACT.phone}
        </a>
      </div>

      <Link
        href="/products"
        className="group flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 transition-colors duration-150 hover:border-emerald-200 hover:bg-emerald-50"
      >
        <span className="text-base" aria-hidden>🛒</span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold text-slate-700 group-hover:text-emerald-700">
            {isVietnamese ? "Xem toàn bộ sản phẩm LIKEFOOD" : "Browse all LIKEFOOD products"}
          </span>
          <span className="block text-[11px] text-slate-400">
            {isVietnamese ? "Có lẽ bạn sẽ thích đấy... 😊" : "You might find something you love... 😊"}
          </span>
        </span>
        <span className="text-slate-300 transition-colors duration-150 group-hover:text-emerald-600" aria-hidden>→</span>
      </Link>
    </motion.div>
  );
}

/* ─── Header icon button ─── */
function HeaderIconButton({
  onClick,
  label,
  children,
  className = "",
}: {
  onClick: () => void;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30 ${className}`}
    >
      {children}
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════ */
/*  MAIN COMPONENT                                             */
/* ═══════════════════════════════════════════════════════════ */

export default function ChatbotAI() {
  const router = useRouter();
  const { status: authStatus } = useSession();
  const { setChatOpen } = useChatOpen();
  const { t, language, isVietnamese } = useLanguage();
  const isMobile = useIsMobileViewport();
  const { visible: launcherVisible } = useFloatingVisibility(400);
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [aiMessages, setAiMessages] = useState<Message[]>([isVietnamese ? INITIAL_MESSAGE_VI : INITIAL_MESSAGE_EN]);
  const [liveMessages, setLiveMessages] = useState<Message[]>([]);
  const [isAiStateLoaded, setIsAiStateLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("likefood_ai_chat");
      if (saved) {
        const data = JSON.parse(saved);
        if (Date.now() - data.lastUpdated < 24 * 60 * 60 * 1000) {
          setAiMessages(
            (data.messages as Array<Omit<Message, "timestamp"> & { timestamp: string }>)
              // An answer that was still streaming when the page was left has no content: drop it
              .filter((m) => m.role === "user" || (m.content && !STATUS_LINE.test(m.content.trim())))
              .map((m) => ({ ...m, timestamp: new Date(m.timestamp) }))
          );
        } else {
          localStorage.removeItem("likefood_ai_chat");
        }
      }
    } catch {}
    setIsAiStateLoaded(true);
  }, []);

  useEffect(() => {
    if (!isAiStateLoaded) return;
    localStorage.setItem("likefood_ai_chat", JSON.stringify({
      lastUpdated: Date.now(),
      messages: aiMessages
    }));
  }, [aiMessages, isAiStateLoaded]);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingId, setStreamingId] = useState<number | null>(null);
  const [showQuickReplies, setShowQuickReplies] = useState(true);
  const [hasNotification, setHasNotification] = useState(false);
  const [notifMessage, setNotifMessage] = useState("");
  const [showNotifBubble, setShowNotifBubble] = useState(false);
  const [showNewPill, setShowNewPill] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const nearBottomRef = useRef(true);
  const prevCountRef = useRef(0);
  const notifTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const wasOpenRef = useRef(false);

  // ─── Live Chat State ───────────────────────────────────────
  const [chatMode, setChatMode] = useState<ChatMode>("ai");
  const messages = chatMode === "live" ? liveMessages : aiMessages;
  const [liveChatId, setLiveChatId] = useState<number | null>(null);
  const [liveChatStatus, setLiveChatStatus] = useState<LiveChatStatus>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isEndingLiveChat, setIsEndingLiveChat] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  /** Id cursor: highest live-chat message id already received (null = history not loaded yet). */
  const lastLiveIdRef = useRef<number | null>(null);
  const pollBusyRef = useRef(false);
  const liveChatIdRef = useRef<number | null>(null);
  liveChatIdRef.current = liveChatId;
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;
  const resumeCheckedRef = useRef(false);
  const closeNoticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isShowingCloseNoticeRef = useRef(false);

  const busy = isLoading || streamingId !== null;

  /*
   * Messages that already existed when the panel opened (or the mode changed)
   * render without an enter animation; only new ones pop in.
   */
  const baselineRef = useRef<{ key: string; ids: Set<number> }>({ key: "", ids: new Set() });
  const baselineKey = `${isOpen}-${chatMode}`;
  if (baselineRef.current.key !== baselineKey) {
    baselineRef.current = { key: baselineKey, ids: new Set(messages.map((m) => m.uiKey ?? m.id)) };
  }

  const resetToAiMode = useCallback(() => {
    if (closeNoticeTimerRef.current) {
      clearTimeout(closeNoticeTimerRef.current);
      closeNoticeTimerRef.current = null;
    }
    isShowingCloseNoticeRef.current = false;
    setChatMode("ai");
    setLiveChatId(null);
    setLiveChatStatus(null);
    setLiveMessages([]);
    lastLiveIdRef.current = null;
    if (pollRef.current) clearInterval(pollRef.current);
    setInput("");
    setShowQuickReplies(true);
    setAiMessages([isVietnamese ? INITIAL_MESSAGE_VI : INITIAL_MESSAGE_EN]);
  }, [isVietnamese]);

  /** Show who ended the live chat, then go back to a fresh AI conversation. */
  const showClosedNoticeThenExit = useCallback((closedBy: "staff" | "self" = "staff") => {
    if (isShowingCloseNoticeRef.current) return;
    isShowingCloseNoticeRef.current = true;

    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }

    setIsLoading(false);
    setIsConnecting(false);
    setIsEndingLiveChat(false);
    setInput("");

    const closeNotice = closedBy === "self"
      ? (isVietnamese
        ? "Bạn đã kết thúc phiên chat. Cảm ơn bạn đã liên hệ LIKEFOOD! Đang chuyển hướng🙏"
        : "You ended the chat session. Thank you for contacting LIKEFOOD! Redirecting🙏")
      : (isVietnamese
        ? "Phiên chat đã được đóng bởi nhân viên. Cảm ơn bạn đã liên hệ LIKEFOOD! Đang chuyển hướng🙏"
        : "The chat session has been closed by support. Thank you for contacting LIKEFOOD! Redirecting🙏");

    // Closed while the panel is hidden: tell the customer on the launcher
    if (!isOpenRef.current && closedBy === "staff") {
      setHasNotification(true);
      setShowNotifBubble(true);
      setNotifMessage(isVietnamese ? "Phiên hỗ trợ trực tiếp đã kết thúc 🙏" : "Your live support chat has ended 🙏");
    }

    setLiveMessages((prev) => {
      const exists = prev.some((m) => m.content.includes("Đang chuyển hướng🙏") || m.content.includes("Redirecting🙏"));
      if (exists) return prev;
      return [
        ...prev,
        {
          id: Date.now() + 99,
          role: "model",
          content: closeNotice,
          timestamp: new Date(),
          senderType: "ADMIN",
        },
      ];
    });

    if (closeNoticeTimerRef.current) clearTimeout(closeNoticeTimerRef.current);
    closeNoticeTimerRef.current = setTimeout(() => {
      resetToAiMode();
      setIsOpen(false);
      setChatOpen(false);
    }, 3000);
  }, [isVietnamese, resetToAiMode, setChatOpen]);

  /* ─ Auto-scroll: follow new content only when the reader is near the bottom ─ */
  const handleMessagesScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    nearBottomRef.current = near;
    if (near) setShowNewPill(false);
  }, []);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
    nearBottomRef.current = true;
    setShowNewPill(false);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const added = messages.length > prevCountRef.current;
    prevCountRef.current = messages.length;
    if (nearBottomRef.current) {
      el.scrollTo({ top: el.scrollHeight, behavior: added ? "smooth" : "auto" });
    } else if (added) {
      setShowNewPill(true);
    }
  }, [messages]);

  /* ─ Late content (product cards, images) grows the list: keep following it when near the bottom ─ */
  useEffect(() => {
    const content = contentRef.current;
    const el = scrollRef.current;
    if (!isOpen || !content || !el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if (nearBottomRef.current) el.scrollTop = el.scrollHeight;
    });
    ro.observe(content);
    return () => ro.disconnect();
  }, [isOpen, chatMode]);

  /* ─ Open: jump to the latest message and focus the input. Close: focus back to the launcher ─ */
  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const raf = requestAnimationFrame(() => {
        const el = scrollRef.current;
        if (el) el.scrollTop = el.scrollHeight;
        nearBottomRef.current = true;
        prevCountRef.current = messages.length;
        setShowNewPill(false);
        textareaRef.current?.focus({ preventScroll: true });
      });
      return () => cancelAnimationFrame(raf);
    }
    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      const active = document.activeElement;
      if (!active || active === document.body || panelRef.current?.contains(active)) {
        launcherRef.current?.focus({ preventScroll: true });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, chatMode]);


  /* ─ Polling for live chat messages (id cursor). Keeps a slow poll while the panel is closed ─ */
  useEffect(() => {
    if (chatMode !== "live" || !liveChatId) {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
      return;
    }

    const chatId = liveChatId;
    let cancelled = false;

    const poll = async () => {
      if (pollBusyRef.current) return;
      pollBusyRef.current = true;
      try {
        const isInitialPoll = lastLiveIdRef.current === null;
        const cursor = isInitialPoll ? "" : `?afterId=${lastLiveIdRef.current}`;
        const res = await fetch(`/api/live-chat/${chatId}/messages${cursor}`);
        if (cancelled || liveChatIdRef.current !== chatId) return;
        if (!res.ok) {
          // Signed out, or the chat is gone / not ours any more: leave live mode quietly
          if (res.status === 401 || res.status === 403 || res.status === 404) resetToAiMode();
          return;
        }

        const data = await res.json();
        if (cancelled || liveChatIdRef.current !== chatId) return;
        if (typeof data.lastId === "number") {
          lastLiveIdRef.current = Math.max(lastLiveIdRef.current ?? 0, data.lastId);
        } else if (isInitialPoll) {
          lastLiveIdRef.current = 0;
        }

        const closed = data.chatStatus === "CLOSED";
        if (data.chatStatus === "OPEN" || data.chatStatus === "ASSIGNED") {
          setLiveChatStatus(data.chatStatus);
        }

        type ApiMessage = { id: number; senderType: "USER" | "ADMIN" | "AI"; content: string; createdAt: string };
        const incoming: ApiMessage[] = (Array.isArray(data.messages) ? data.messages : []).filter((m: ApiMessage) => {
          // Initial load: whole history. Later polls: only staff messages (own ones are added locally)
          if (!isInitialPoll && m.senderType === "USER") return false;
          // The server's (Vietnamese-only) close notice is replaced by the bilingual one below
          if (closed && m.senderType === "AI") return false;
          return true;
        });

        if (incoming.length > 0) {
          setLiveMessages(prev => {
            const existingIds = new Set(prev.map(m => m.id));
            const newMsgs: Message[] = incoming
              .filter(m => !existingIds.has(m.id))
              .map(m => ({
                id: m.id,
                role: m.senderType === "USER" ? "user" as const : "model" as const,
                content: m.content,
                timestamp: new Date(m.createdAt),
                senderType: m.senderType,
              }));
            return newMsgs.length > 0 ? [...prev, ...newMsgs] : prev;
          });

          // Panel hidden: badge + bubble only for real replies from staff
          const staffReplies = isInitialPoll ? 0 : incoming.filter(m => m.senderType === "ADMIN").length;
          if (staffReplies > 0 && !isOpenRef.current) {
            setHasNotification(true);
            setShowNotifBubble(true);
            setNotifMessage(isVietnamese ? "Nhân viên LIKEFOOD vừa trả lời bạn 💬" : "LIKEFOOD support replied to you 💬");
          }
        }

        if (closed) showClosedNoticeThenExit("staff");
      } catch {
        // Silent fail for polling
      } finally {
        pollBusyRef.current = false;
      }
    };

    void poll();
    pollRef.current = setInterval(() => void poll(), isOpen ? 3000 : 10000);
    return () => {
      cancelled = true;
      if (pollRef.current) clearInterval(pollRef.current);
      pollRef.current = null;
    };
  }, [chatMode, liveChatId, isOpen, isVietnamese, resetToAiMode, showClosedNoticeThenExit]);

  /* ─ After a reload: resume the signed-in user's active live chat ─ */
  useEffect(() => {
    if (authStatus !== "authenticated" || resumeCheckedRef.current) return;
    resumeCheckedRef.current = true;
    void (async () => {
      try {
        const res = await fetch("/api/live-chat?mine=1");
        if (!res.ok) return;
        const data = await res.json();
        const chat = data?.chat as { id: number; status: "OPEN" | "ASSIGNED" } | null;
        // Never take over a session already started here, or an AI answer in progress
        if (!chat?.id || liveChatIdRef.current || abortRef.current) return;
        lastLiveIdRef.current = null;
        setLiveMessages([]);
        setLiveChatId(chat.id);
        setLiveChatStatus(chat.status === "ASSIGNED" ? "ASSIGNED" : "OPEN");
        setChatMode("live");
        setShowQuickReplies(false);
      } catch {
        // Not critical: the user can still start a chat manually
      }
    })();
  }, [authStatus]);

  /* ─ Cleanup on unmount ─ */
  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
      if (closeNoticeTimerRef.current) clearTimeout(closeNoticeTimerRef.current);
      if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
      abortRef.current?.abort();
    };
  }, []);

  /* ─ Notification bubble hides by itself; the dot stays until the chat is opened ─ */
  useEffect(() => {
    if (!showNotifBubble) return;
    const timer = setTimeout(() => setShowNotifBubble(false), 8000);
    return () => clearTimeout(timer);
  }, [showNotifBubble]);

  const openAssistant = useCallback(() => {
    if (notifTimerRef.current) {
      clearTimeout(notifTimerRef.current);
      notifTimerRef.current = null;
    }
    setIsOpen(true);
    setChatOpen(true);
    setHasNotification(false);
    setShowNotifBubble(false);
    setNotifMessage("");
  }, [setChatOpen]);

  /** Hide the panel; the conversation stays as it is. */
  const minimizeAssistant = useCallback(() => {
    setIsOpen(false);
    setChatOpen(false);
  }, [setChatOpen]);

  const closeAssistant = useCallback(() => {
    setIsOpen(false);
    setChatOpen(false);
    if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
    notifTimerRef.current = null;
    // Live chat: the launcher only lights up for real staff replies (see the polling effect)
    if (chatMode === "live") return;
    // Hiển thị notification sau 3 giây khi đóng chat
    notifTimerRef.current = setTimeout(() => {
      notifTimerRef.current = null;
      setHasNotification(true);
      setShowNotifBubble(true);
      setNotifMessage(language === "vi"
        ? "Bạn có tin nhắn từ LIKEFOOD AI 👋"
        : "You have a message from LIKEFOOD AI 👋");
    }, 3000);
  }, [setChatOpen, language, chatMode]);

  /* ─ Escape closes the panel ─ */
  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") closeAssistant();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen, closeAssistant]);


  /* ─ Internal links inside answers: client-side navigation; on mobile the sheet gets out of the way ─ */
  const handleMessagesClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    const anchor = (e.target as HTMLElement).closest("a");
    if (!anchor) return;
    const href = anchor.getAttribute("href") || "";
    let path = href;
    if (href.startsWith(window.location.origin)) path = href.slice(window.location.origin.length) || "/";
    if (!path.startsWith("/") || path.startsWith("//") || anchor.target === "_blank") return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    router.push(path);
    if (isMobile) minimizeAssistant();
  };

  const handleProductNavigate = useCallback(() => {
    if (isMobile) minimizeAssistant();
  }, [isMobile, minimizeAssistant]);

  const resetConversation = () => {
    abortRef.current?.abort();
    setAiMessages([isVietnamese ? INITIAL_MESSAGE_VI : INITIAL_MESSAGE_EN]);
    setInput("");
    setShowQuickReplies(true);
    setChatMode("ai");
    setLiveChatId(null);
    lastLiveIdRef.current = null;
    if (pollRef.current) clearInterval(pollRef.current);
    textareaRef.current?.focus();
  };

  const endLiveChat = async () => {
    if (!liveChatId || chatMode !== "live") {
      resetToAiMode();
      return;
    }

    setIsEndingLiveChat(true);
    try {
      const res = await fetch(`/api/live-chat/${liveChatId}/close`, { method: "POST" });
      // 404: the chat no longer exists, nothing left to close
      if (!res.ok && res.status !== 404) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || (isVietnamese ? "Không thể kết thúc phiên chat." : "Could not end the chat."));
      }
      showClosedNoticeThenExit("self");
    } catch (error) {
      // Keep the session: the chat is still open on the server
      setIsEndingLiveChat(false);
      setLiveMessages(prev => [...prev, {
        id: Date.now(),
        role: "model",
        content: `❌ ${error instanceof Error && error.message !== "Failed to fetch"
          ? error.message
          : (isVietnamese ? "Không thể kết thúc phiên chat. Vui lòng thử lại." : "Could not end the chat. Please try again.")}`,
        timestamp: new Date(),
      }]);
    }
  };

  /* ─── Switch to Live Chat ─── */
  const enterLiveChatMode = () => {
    setChatMode("live");
    setLiveChatId(null);
    setLiveChatStatus(null);
    setLiveMessages([]);
    lastLiveIdRef.current = null;
    setShowQuickReplies(false);
  };

  const startLiveChatSession = async () => {
    // A new session never shows messages (or the close notice) of the previous one
    setLiveMessages([]);
    lastLiveIdRef.current = null;
    isShowingCloseNoticeRef.current = false;
    setIsConnecting(true);
    try {
      const res = await fetch("/api/live-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: isVietnamese
            ? "Xin chào, tôi muốn được hỗ trợ trực tiếp."
            : "Hello, I'd like to speak with a support agent.",
          subject: "Live Chat từ Chatbot",
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (res.status === 401) {
          setLiveMessages(prev => [...prev, {
            id: Date.now(),
            role: "model",
            content: isVietnamese
              ? "⚠️ Bạn cần **đăng nhập** để chat trực tiếp với nhân viên. Vui lòng đăng nhập rồi thử lại nhé!"
              : "⚠️ Please **log in** to chat with a support agent.",
            timestamp: new Date(),
          }]);
          return;
        }
        throw new Error(data?.error || (isVietnamese ? "Không thể kết nối." : "Could not connect."));
      }

      const data = await res.json();
      lastLiveIdRef.current = null;
      setLiveChatId(data.chatId);
      setChatMode("live");
      // Existing chat: keep its real status; a new one always starts waiting (ASSIGNED once staff picks it up).
      setLiveChatStatus(data.status === "ASSIGNED" ? "ASSIGNED" : "OPEN");
    } catch (error) {
      setLiveMessages(prev => [...prev, {
        id: Date.now(),
        role: "model",
        content: isVietnamese
          ? `❌ ${error instanceof Error ? error.message : "Không thể kết nối live chat."}`
          : `❌ ${error instanceof Error ? error.message : "Could not connect to live chat."}`,
        timestamp: new Date(),
      }]);
    } finally {
      setIsConnecting(false);
    }
  };

  /* ─── Back to AI mode ─── */
  const switchToAI = () => {
    setChatMode("ai");
    setLiveChatId(null);
    setLiveChatStatus(null);
    setLiveMessages([]);
    lastLiveIdRef.current = null;
    if (pollRef.current) clearInterval(pollRef.current);
  };

  /* ─ Send message ─ */
  const sendMessage = async (value?: string) => {
    const nextInput = (value ?? input).trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!nextInput || busy) return;

    setShowQuickReplies(false);
    // The reader just sent something: always bring the conversation to the bottom
    nearBottomRef.current = true;

    const mode = chatMode;
    const setList = mode === "live" ? setLiveMessages : setAiMessages;

    const userMessage: Message = {
      id: Number(Date.now()),
      role: "user",
      content: nextInput,
      timestamp: new Date(),
      senderType: "USER",
    };

    setList((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    if (textareaRef.current) textareaRef.current.style.height = "auto";

    let aiPlaceholderId: number | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    const timeoutText = isVietnamese
      ? "Phản hồi đang lâu hơn bình thường. Bạn bấm thử lại nhé! 🙏"
      : "The answer is taking longer than usual. Please try again! 🙏";

    try {
      if (mode === "live" && liveChatId) {
        // ─── Live Chat Mode: gửi qua API ───────────────
        const res = await fetch(`/api/live-chat/${liveChatId}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: nextInput }),
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          if (data?.code === "CHAT_CLOSED") {
            showClosedNoticeThenExit("staff");
            return;
          }
          throw new Error(data?.error || (isVietnamese ? "Không thể gửi tin nhắn." : "Could not send the message."));
        }

        // Update local message ID with server DB ID to prevent polling duplicates
        const data = await res.json();
        if (data.message?.id) {
          setLiveMessages(prev =>
            prev.map(m =>
              m.id === userMessage.id ? { ...m, id: data.message.id, uiKey: m.uiKey ?? m.id } : m
            )
          );
        }

        // Live Chat: KHÔNG tự trả lời — chỉ chờ nhân viên
        // Message đã được gửi về server → Telegram notification tự động
      } else {
        // ─── AI Chat Mode: SSE Streaming ──────────────
        const currentMsgId = Number(Date.now()) + 1;
        aiPlaceholderId = currentMsgId;
        // Add an empty model message that will be filled by streaming
        setAiMessages((prev) => [...prev, {
          id: currentMsgId,
          role: "model" as const,
          content: "",
          timestamp: new Date(),
          senderType: "AI" as const,
        }]);
        setStreamingId(currentMsgId);

        const controller = new AbortController();
        abortRef.current = controller;
        timeoutId = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

        const response = await fetch("/api/ai/chat/stream", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            message: nextInput,
            sessionId: analytics.getSessionId(),
            anonymousId: analytics.getAnonymousId(),
            // Only real conversation turns: no welcome text, no italic status lines, no empty placeholders, no error bubbles
            history: messages
              .filter((m) => m.id !== INITIAL_MESSAGE_VI.id && m.id !== INITIAL_MESSAGE_EN.id)
              .filter((m) => !m.isError)
              .filter((m) => m.content.trim() && !STATUS_LINE.test(m.content.trim()))
              .slice(-20)
              .map((m) => ({ role: m.role, content: m.content })),
          }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData?.error || errData?.message || (isVietnamese ? "Không thể kết nối. Vui lòng thử lại!" : "Connection failed. Please try again!"));
        }

        // Parse SSE stream
        if (response.body) {
          // Tắt loading indicator — stream message tự hiện content real-time
          setIsLoading(false);
          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          let fullContent = "";
          let buffer = "";
          let eventType = "";
          let errorOnly = false;

          try {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;

              // SSE lines can be split across network chunks — keep the partial tail
              buffer += decoder.decode(value, { stream: true });
              const lines = buffer.split("\n");
              buffer = lines.pop() ?? "";

              for (const line of lines) {
                const trimmedLine = line.trim();
                if (trimmedLine.startsWith("event:")) {
                  eventType = trimmedLine.slice(6).trim();
                  continue;
                }
                if (!trimmedLine.startsWith("data:")) continue;

                try {
                  const evt = JSON.parse(trimmedLine.slice(5).trim());
                  if (eventType === "thinking" && !fullContent && evt?.message) {
                    // Status while the AI is reading the database
                    const status = `_${evt.message}_`;
                    setAiMessages((prev) =>
                      prev.map((m) => (m.id === currentMsgId ? { ...m, content: status } : m))
                    );
                    continue;
                  }
                  if (eventType === "error" && !fullContent && evt?.message) {
                    fullContent = evt.message;
                    errorOnly = true;
                  }
                  const content = evt?.data?.content || evt?.content || "";
                  if (content) {
                    fullContent = content;
                    errorOnly = false;
                  }
                  if (fullContent) {
                    const shown = fullContent;
                    setAiMessages((prev) =>
                      prev.map((m) =>
                        m.id === currentMsgId ? { ...m, content: shown } : m
                      )
                    );
                  }
                } catch {
                  // Skip invalid JSON lines
                }
              }
            }
          } catch {
            // Stream ended or error — use whatever we have
          }

          // Ensure we have content, otherwise show error
          if (!fullContent || errorOnly) {
            const fallback = controller.signal.aborted
              ? timeoutText
              : fullContent || (isVietnamese ? "Mình đang cập nhật dữ liệu. Bạn thử hỏi lại nhé! 😊" : "I'm updating data. Please try again! 😊");
            setAiMessages((prev) =>
              prev.map((m) =>
                m.id === currentMsgId
                  ? { ...m, content: fallback, isError: true, retryText: nextInput }
                  : m
              )
            );
          }
        } else {
          // Fallback: no streaming support — try json
          const data = await response.json().catch(() => ({}));
          const replyContent = data.content ?? data.response ?? (isVietnamese ? "Mình đang cập nhật. Bạn thử hỏi lại nhé! 😊" : "Updating. Please try again! 😊");
          setAiMessages((prev) =>
            prev.map((m) =>
              m.id === currentMsgId ? { ...m, content: replyContent } : m
            )
          );
        }
      }
    } catch (error) {
      const isAbort = error instanceof DOMException && error.name === "AbortError";
      const errorText = isAbort
        ? timeoutText
        : error instanceof Error
          ? error.message
          : (isVietnamese ? "Kết nối tạm gián đoạn. Thử lại sau ít phút nhé! 🙏" : "Connection interrupted. Try again later! 🙏");
      const errorMessage: Message = {
        id: Date.now() + 2,
        role: "model",
        content: errorText,
        timestamp: new Date(),
        isError: true,
        retryText: nextInput,
      };
      if (aiPlaceholderId !== null) {
        const placeholderId = aiPlaceholderId;
        // Reuse the (empty) answer placeholder so no blank bubble is left behind
        setAiMessages((prev) =>
          prev.map((m) => (m.id === placeholderId ? { ...m, content: errorText, isError: true, retryText: nextInput } : m))
        );
      } else {
        setList((prev) => [...prev, errorMessage]);
      }
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      abortRef.current = null;
      setIsLoading(false);
      setStreamingId(null);
    }
  };

  /** Remove the failed answer (and the question before it), then ask again. */
  const retryMessage = (failed: Message) => {
    const text = failed.retryText;
    if (!text || busy) return;
    const setList = chatMode === "live" ? setLiveMessages : setAiMessages;
    setList((prev) => {
      const idx = prev.findIndex((m) => m.id === failed.id);
      if (idx < 0) return prev;
      const start = idx > 0 && prev[idx - 1].role === "user" && prev[idx - 1].content === text ? idx - 1 : idx;
      return [...prev.slice(0, start), ...prev.slice(idx + 1)];
    });
    void sendMessage(text);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // Do not send while a Vietnamese IME (Telex/VNI) is still composing a character
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";
  };

  /* ─── Derived UI ─── */
  const lastMessage = messages[messages.length - 1];
  const streamingMessage = streamingId !== null ? messages.find((m) => m.id === streamingId) : undefined;
  const isWaitingFirstToken =
    !!streamingMessage && (!streamingMessage.content.trim() || STATUS_LINE.test(streamingMessage.content.trim()));
  const statusText = isWaitingFirstToken && streamingMessage?.content
    ? streamingMessage.content.trim().replace(/^_|_$/g, "")
    : undefined;

  const headerTitle = chatMode === "live"
    ? (isVietnamese ? "Hỗ trợ trực tiếp" : "Live support")
    : (isVietnamese ? "Trợ lý LIKEFOOD" : "LIKEFOOD Assistant");
  const headerStatus = chatMode === "live"
    ? !liveChatId
      ? (isVietnamese ? "Chat trực tiếp với nhân viên" : "Chat with a support agent")
      : liveChatStatus === "ASSIGNED"
        ? (isVietnamese ? "Nhân viên đã kết nối" : "Agent connected")
        : (isVietnamese ? "Đang chờ nhân viên" : "Waiting for an agent")
    : busy
      ? (isVietnamese ? "Đang trả lời…" : "Typing…")
      : (isVietnamese ? "Trực tuyến • Sẵn sàng hỗ trợ" : "Online • Ready to help");

  const panelLabel = isVietnamese ? "Trò chuyện với LIKEFOOD AI" : "Chat with LIKEFOOD AI";
  const showLauncher = launcherVisible;
  const charCount = input.length;

  // Floating chat box on every screen size (phones included), opening from the launcher corner.
  const panelMotion = {
        initial: { opacity: 0, scale: 0.96, y: 12 },
        animate: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.3, ease: EASE_OUT } },
        exit: { opacity: 0, scale: 0.96, y: 12, transition: { duration: DURATION.fast, ease: EASE_OUT } },
      };

  return (
    <>
      {/* ═══════ Launcher (toggle) ═══════ */}
      <motion.div
        initial={false}
        animate={showLauncher ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.9, y: 8 }}
        transition={{ duration: DURATION.base, ease: EASE_OUT }}
        style={{ pointerEvents: showLauncher ? "auto" : "none" }}
        className={`fixed right-3 z-[90] lg:right-6 ${LAUNCHER_BOTTOM}`}
        aria-hidden={!showLauncher}
      >
        <button
          ref={launcherRef}
          type="button"
          onClick={isOpen ? minimizeAssistant : openAssistant}
          tabIndex={showLauncher ? 0 : -1}
          aria-expanded={isOpen}
          aria-controls="likefood-ai-chat-panel"
          aria-label={isOpen
            ? (isVietnamese ? "Thu nhỏ khung chat" : "Minimize chat")
            : (language === "vi" ? "LIKEFOOD AI - Mở chat" : "LIKEFOOD AI - Open chat")}
          className={`${LAUNCHER_SHAPE} bg-primary text-white hover:bg-primary/90`}
        >
          <AnimatePresence initial={false} mode="wait">
            {isOpen ? (
              <motion.span
                key="close"
                initial={{ opacity: 0, rotate: -45, scale: 0.8 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 45, scale: 0.8 }}
                transition={{ duration: DURATION.fast, ease: EASE_OUT }}
                className="flex"
              >
                <X className="h-6 w-6" />
              </motion.span>
            ) : (
              <motion.span
                key="bot"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: DURATION.fast, ease: EASE_OUT }}
                className="flex"
              >
                <Image src="/ChatBotAI.png" alt="" width={28} height={28} className="object-contain" />
              </motion.span>
            )}
          </AnimatePresence>

          {/* Unread (rose) or online (emerald) dot */}
          {!isOpen && (
            <span
              className={`absolute right-0.5 top-0.5 h-3 w-3 rounded-full ring-2 ring-white ${hasNotification ? "bg-rose-500" : "bg-emerald-400"}`}
              aria-hidden
            />
          )}
        </button>

        {/* Notification bubble */}
        <AnimatePresence>
          {hasNotification && showNotifBubble && !isOpen && showLauncher && (
            <motion.button
              type="button"
              variants={popIn}
              initial="hidden"
              animate="show"
              exit="exit"
              onClick={openAssistant}
              className="absolute right-[4.25rem] top-1/2 flex max-w-[220px] -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13px] font-medium text-slate-700 shadow-md transition-colors duration-150 hover:border-emerald-200"
            >
              <span className="truncate">{notifMessage}</span>
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>

      {/* ═══════ Chat Window ═══════ */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="chat-panel"
            ref={panelRef}
            id="likefood-ai-chat-panel"
            role="dialog"
            aria-modal={false}
            aria-label={panelLabel}
            initial={panelMotion.initial}
            animate={panelMotion.animate}
            exit={panelMotion.exit}
            className="fixed left-3 right-3 bottom-[calc(9rem+env(safe-area-inset-bottom))] h-[min(520px,calc(100dvh-11rem-env(safe-area-inset-bottom)))] z-[150] flex origin-bottom-right flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/15 sm:left-auto sm:right-3 sm:h-[min(600px,calc(100dvh-10rem-env(safe-area-inset-bottom)))] sm:w-[380px] lg:right-6 lg:bottom-[5.75rem] lg:h-[min(640px,calc(100dvh-7.5rem))]"
          >
            {/* ─── Header ─── */}
            <div className="flex shrink-0 items-center gap-3 border-b border-slate-100 bg-white px-4 py-3">
              <div className="relative">
                {chatMode === "live" ? <AdminAvatar size="md" /> : <BotAvatar size="md" />}
                <span
                  className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-white ${chatMode === "live" && liveChatStatus !== "ASSIGNED" ? "bg-sky-400" : "bg-emerald-500"}`}
                  aria-hidden
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-900">{headerTitle}</p>
                <p className="truncate text-xs text-slate-500" aria-live="polite">{headerStatus}</p>
              </div>
              <div className="flex items-center gap-0.5">
                {chatMode === "live" ? (
                  <>
                    <HeaderIconButton onClick={switchToAI} label={isVietnamese ? "Quay về chat AI" : "Switch back to AI chat"}>
                      <ArrowLeft className="h-4 w-4" />
                    </HeaderIconButton>
                    <button
                      type="button"
                      onClick={() => void endLiveChat()}
                      disabled={isEndingLiveChat}
                      className="inline-flex h-8 shrink-0 items-center rounded-xl px-2.5 text-xs font-semibold text-rose-600 transition-colors duration-150 hover:bg-rose-50 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/30"
                      title={isVietnamese ? "Kết thúc đoạn chat" : "End chat session"}
                      aria-label={isVietnamese ? "Kết thúc đoạn chat" : "End current chat session"}
                    >
                      {isEndingLiveChat
                        ? (isVietnamese ? "Đang đóng..." : "Closing...")
                        : (isVietnamese ? "Kết thúc" : "End chat")}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={enterLiveChatMode}
                      disabled={isConnecting}
                      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30"
                      title={isVietnamese ? "Chat với nhân viên" : "Chat with agent"}
                      aria-label={isVietnamese ? "Kết nối nhân viên hỗ trợ" : "Connect to support agent"}
                    >
                      <Headphones className="h-4 w-4" />
                      <span className="hidden min-[400px]:inline">{isVietnamese ? "Nhân viên" : "Agent"}</span>
                    </button>
                    <HeaderIconButton onClick={resetConversation} label={t("chat.newConversation") || (isVietnamese ? "Cuộc trò chuyện mới" : "New conversation")}>
                      <RotateCcw className="h-4 w-4" />
                    </HeaderIconButton>
                  </>
                )}
                <HeaderIconButton onClick={minimizeAssistant} label={isVietnamese ? "Thu nhỏ" : "Minimize"} className="hidden sm:flex">
                  <Minus className="h-4 w-4" />
                </HeaderIconButton>
                <HeaderIconButton onClick={closeAssistant} label={isVietnamese ? "Đóng" : "Close"}>
                  <X className="h-4 w-4" />
                </HeaderIconButton>
              </div>
            </div>

            {chatMode === "live" && !liveChatId && (
              <div className="shrink-0 border-b border-slate-100 bg-white px-4 py-3">
                <p className="text-[13px] font-semibold text-slate-800">
                  {isVietnamese
                    ? "Bấm để bắt đầu cuộc trò chuyện với nhân viên"
                    : "Click to start conversation with support"}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {isVietnamese
                    ? "Khi bắt đầu, hệ thống sẽ gửi thông báo đến nhân viên qua Telegram."
                    : "Once started, the system will notify support via Telegram."}
                </p>
                <button
                  type="button"
                  onClick={() => void startLiveChatSession()}
                  disabled={isConnecting}
                  className="mt-2.5 inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-primary/90 disabled:opacity-60"
                >
                  <Headphones className="h-4 w-4" />
                  {isConnecting
                    ? (isVietnamese ? "Đang bắt đầu..." : "Starting...")
                    : (isVietnamese ? "Bắt đầu cuộc trò chuyện" : "Start conversation")}
                </button>
              </div>
            )}

            {/* ─── Live Chat Waiting Banner ─── */}
            {chatMode === "live" && liveChatId && liveChatStatus !== "CLOSED" && (
              <WaitingBanner
                isVietnamese={isVietnamese}
                status={liveChatStatus === "ASSIGNED" ? "ASSIGNED" : "OPEN"}
              />
            )}

            {/* ─── Messages ─── */}
            <div className="relative min-h-0 flex-1">
              <div
                ref={scrollRef}
                onScroll={handleMessagesScroll}
                onClick={handleMessagesClick}
                className="h-full overflow-y-auto overscroll-contain bg-slate-50 px-4 py-4"
                role="log"
                aria-live="polite"
                aria-relevant="additions"
                aria-label={isVietnamese ? "Tin nhắn" : "Messages"}
              >
                <div ref={contentRef} className="space-y-3">
                {messages.map((msg) => {
                  const key = msg.uiKey ?? msg.id;
                  const animateIn = !baselineRef.current.ids.has(key);
                  if (msg.id === streamingId && isWaitingFirstToken) {
                    return (
                      <motion.div key={key} variants={popIn} initial={animateIn ? "hidden" : false} animate="show">
                        <TypingBubble status={statusText} isVietnamese={isVietnamese} />
                      </motion.div>
                    );
                  }
                  return (
                    <MessageBubble
                      key={key}
                      message={msg}
                      isLast={msg === lastMessage && !busy}
                      animateIn={animateIn}
                      isStreaming={msg.id === streamingId}
                      isVietnamese={isVietnamese}
                      onRetry={retryMessage}
                      onProductNavigate={handleProductNavigate}
                    />
                  );
                })}

                {/* Live chat: message being delivered */}
                {isLoading && chatMode === "live" && (
                  <p className="pr-1 text-right text-[11px] text-slate-400" role="status">
                    {isVietnamese ? "Đang gửi…" : "Sending…"}
                  </p>
                )}

                {/* Quick replies */}
                {showQuickReplies && messages.length <= 1 && !busy && chatMode === "ai" && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: DURATION.base, ease: EASE_OUT, delay: 0.1 }}
                    className="pl-9 pt-1"
                  >
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {isVietnamese ? "Gợi ý nhanh" : "Quick suggestions"}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(isVietnamese ? QUICK_REPLIES_VI : QUICK_REPLIES_EN).map((qr) => (
                        <button
                          key={qr.text}
                          type="button"
                          onClick={() => void sendMessage(qr.text)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors duration-150 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30"
                        >
                          <span aria-hidden>{qr.emoji}</span>
                          <span>{qr.text}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
                </div>
              </div>

              {/* "New messages" pill when the reader has scrolled up */}
              <AnimatePresence>
                {showNewPill && (
                  <motion.button
                    type="button"
                    variants={popIn}
                    initial="hidden"
                    animate="show"
                    exit="exit"
                    onClick={() => scrollToBottom("smooth")}
                    className="absolute bottom-3 left-1/2 z-10 inline-flex h-8 -translate-x-1/2 items-center gap-1.5 rounded-full bg-slate-900/90 px-3 text-xs font-semibold text-white shadow-md transition-colors duration-150 hover:bg-slate-900"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                    {isVietnamese ? "Tin nhắn mới" : "New messages"}
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* ─── Input Area ─── */}
            <div className="shrink-0 border-t border-slate-100 bg-white px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 sm:pb-3">
              <div className="flex items-end gap-2">
                <div className="flex min-h-10 flex-1 items-center rounded-xl border border-slate-200 bg-white px-3 py-2 transition-[border-color,box-shadow] duration-150 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20">
                  <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    maxLength={MAX_MESSAGE_LENGTH}
                    aria-label={isVietnamese ? "Nội dung tin nhắn" : "Message"}
                    placeholder={chatMode === "live"
                      ? (isVietnamese ? "Nhắn tin cho nhân viên..." : "Message support agent...")
                      : (isVietnamese ? "Nhắn tin cho LIKEFOOD AI..." : "Message LIKEFOOD AI...")}
                    rows={1}
                    className="block max-h-[120px] w-full resize-none border-0 bg-transparent p-0 text-sm leading-6 text-slate-800 outline-none placeholder:text-slate-400 focus:ring-0"
                    // The wrapper shows the focus ring; drop the global :focus-visible outline here
                    style={{ height: "auto", outline: "none" }}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => void sendMessage()}
                  disabled={!input.trim() || busy || isEndingLiveChat}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white transition-[background-color,opacity,transform] duration-150 hover:bg-primary/90 active:scale-95 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:active:scale-100"
                  aria-label={t("chat.send") || (isVietnamese ? "Gửi" : "Send")}
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-1.5 flex items-center justify-between gap-2 px-1 text-[11px] text-slate-400">
                <span className="hidden sm:inline">
                  {isVietnamese ? "Enter để gửi · Shift + Enter xuống dòng" : "Enter to send · Shift + Enter for a new line"}
                </span>
                <span className="sm:hidden">
                  {chatMode === "live" ? "LIKEFOOD Live Chat" : "LIKEFOOD AI"}
                </span>
                {charCount > MAX_MESSAGE_LENGTH * 0.8 && (
                  <span className={charCount >= MAX_MESSAGE_LENGTH ? "font-semibold text-rose-600" : ""}>
                    {charCount}/{MAX_MESSAGE_LENGTH}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
