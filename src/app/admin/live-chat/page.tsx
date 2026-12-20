"use client";

/**
 * LIKEFOOD - Admin Live Chat Dashboard
 * Dark Theme - Consistent with Admin Panel
 * Copyright (c) 2026 LIKEFOOD Team
 */

import { Suspense, useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  MessageCircle, Send, CheckCheck, Clock,
  RefreshCw, ChevronLeft, Bot, Loader2, UserCheck, ShieldX, Sparkles
} from "lucide-react";

interface ChatSummary {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  adminId: number | null;
  adminName: string | null;
  status: ChatStatus;
  subject: string | null;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
  createdAt: string;
}

type ChatStatus = "OPEN" | "ASSIGNED" | "CLOSED";

interface ChatMessage {
  id: number;
  chatId: number;
  senderType: "USER" | "ADMIN" | "AI";
  senderId: number | null;
  senderName: string;
  content: string;
  isRead: boolean;
  createdAt: string;
}

interface UnreadByStatus {
  OPEN: number;
  ASSIGNED: number;
  assignedToMe: number;
}

const STATUS_CONFIG = {
  OPEN: { label: "Đang chờ", color: "bg-amber-100 text-amber-700", dot: "bg-amber-400" },
  ASSIGNED: { label: "Đang xử lý", color: "bg-blue-100 text-blue-700", dot: "bg-blue-400" },
  CLOSED: { label: "Đã đóng", color: "bg-zinc-500/10 text-slate-500", dot: "bg-zinc-500" },
};

const MESSAGE_POLL_MS = 3000;
const LIST_POLL_MS = 5000;

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Vừa xong";
  if (mins < 60) return `${mins} phút trước`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} giờ trước`;
  return `${Math.floor(hours / 24)} ngày trước`;
}

function LoadingScreen() {
  return (
    <div className="flex items-center justify-center h-[600px]">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 border-2 border-emerald-500/20 border-t-teal-500 rounded-full animate-spin" />
        <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Loading...</p>
      </div>
    </div>
  );
}

export default function AdminLiveChatPage() {
  // useSearchParams (Telegram deep link ?id=N) needs a Suspense boundary
  return (
    <Suspense fallback={<LoadingScreen />}>
      <AdminLiveChatDashboard />
    </Suspense>
  );
}

function AdminLiveChatDashboard() {
  const searchParams = useSearchParams();
  const deepLinkId = Number(searchParams.get("id")) || null;

  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [selectedChatId, setSelectedChatId] = useState<number | null>(null);
  /** Last known summary of the selected chat (kept when it is not in the current tab). */
  const [selectedSnapshot, setSelectedSnapshot] = useState<ChatSummary | null>(null);
  /** Fresh status of the selected chat, from the messages poll / actions. */
  const [statusOverride, setStatusOverride] = useState<{ id: number; status: ChatStatus } | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [statusFilter, setStatusFilter] = useState<ChatStatus>("OPEN");
  const [unreadByStatus, setUnreadByStatus] = useState<UnreadByStatus>({ OPEN: 0, ASSIGNED: 0, assignedToMe: 0 });
  const [assigningChatId, setAssigningChatId] = useState<number | null>(null);
  const [closingChatId, setClosingChatId] = useState<number | null>(null);
  const [refreshingMessages, setRefreshingMessages] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [suggestingChatId, setSuggestingChatId] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<NodeJS.Timeout | null>(null);
  /** Chat currently on screen: responses for any other chat are ignored. */
  const selectedIdRef = useRef<number | null>(null);
  /** Id cursor: highest message id already loaded for the selected chat. */
  const lastIdRef = useRef<number | null>(null);
  /** Bumped on every chat switch / full reload so late poll responses are dropped. */
  const loadGenRef = useRef(0);
  const pollInFlightRef = useRef(false);
  const nearBottomRef = useRef(true);
  const jumpToBottomRef = useRef(false);
  const prevLastMsgIdRef = useRef<number | null>(null);
  const handledDeepLinkRef = useRef<number | null>(null);

  // Selected chat: always re-derived from the latest list (or snapshot) + fresh status
  const listedChat = selectedChatId !== null ? chats.find(c => c.id === selectedChatId) : undefined;
  const baseChat = listedChat ?? (selectedSnapshot && selectedSnapshot.id === selectedChatId ? selectedSnapshot : null);
  const selectedChat: ChatSummary | null = baseChat
    ? { ...baseChat, status: statusOverride?.id === baseChat.id ? statusOverride.status : baseChat.status }
    : null;

  // Fetch chats
  const fetchChats = useCallback(async () => {
    try {
      const res = await fetch(`/api/live-chat?status=${statusFilter}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return;
      const chatList: ChatSummary[] = data.chats ?? [];
      setChats(chatList);
      if (data.unreadByStatus) setUnreadByStatus(data.unreadByStatus);
      setSelectedSnapshot(prev => (prev ? chatList.find(c => c.id === prev.id) ?? prev : prev));
    } catch (err) {
      console.error("Fetch chats error:", err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void fetchChats();
    const interval = setInterval(fetchChats, LIST_POLL_MS);
    return () => clearInterval(interval);
  }, [fetchChats]);

  /**
   * Fetch messages for a chat. `reset` loads the whole history (chat switch / refresh button);
   * otherwise only messages after the id cursor are fetched and appended.
   */
  const fetchMessages = useCallback(async (chatId: number, reset = false) => {
    if (reset) {
      loadGenRef.current += 1;
      setRefreshingMessages(true);
    } else if (pollInFlightRef.current) {
      return;
    }
    const gen = loadGenRef.current;
    const afterId = reset ? null : lastIdRef.current;
    if (!reset) pollInFlightRef.current = true;
    try {
      const res = await fetch(`/api/live-chat/${chatId}/messages${afterId ? `?afterId=${afterId}` : ""}`);
      const data = await res.json().catch(() => ({}));
      // Late response for a chat that is no longer selected (or superseded by a reload)
      if (selectedIdRef.current !== chatId || gen !== loadGenRef.current) return;
      if (!res.ok) {
        if (reset) toast.error(data.error || "Không thể tải tin nhắn");
        return;
      }

      const incoming: ChatMessage[] = Array.isArray(data.messages) ? data.messages : [];
      if (typeof data.lastId === "number") {
        lastIdRef.current = Math.max(lastIdRef.current ?? 0, data.lastId);
      }
      const readThroughId: number | null = typeof data.readThroughId === "number" ? data.readThroughId : null;

      setMessages(prev => {
        const base = reset ? [] : prev;
        const known = new Set(base.map(m => m.id));
        const added = incoming.filter(m => !known.has(m.id));
        let next = added.length > 0 || reset ? [...base, ...added] : base;
        if (readThroughId !== null && next.some(m => m.senderType !== "USER" && !m.isRead && m.id <= readThroughId)) {
          next = next.map(m => (m.senderType !== "USER" && !m.isRead && m.id <= readThroughId ? { ...m, isRead: true } : m));
        }
        return next;
      });

      if (data.chatStatus === "OPEN" || data.chatStatus === "ASSIGNED" || data.chatStatus === "CLOSED") {
        const status = data.chatStatus as ChatStatus;
        setStatusOverride(prev => (prev?.id === chatId && prev.status === status ? prev : { id: chatId, status }));
      }
    } catch (err) {
      console.error("Fetch messages error:", err);
    } finally {
      if (!reset) pollInFlightRef.current = false;
      if (reset && gen === loadGenRef.current) setRefreshingMessages(false);
    }
  }, []);

  // Switch chat: full load once, then incremental polling
  useEffect(() => {
    selectedIdRef.current = selectedChatId;
    lastIdRef.current = null;
    pollInFlightRef.current = false;
    prevLastMsgIdRef.current = null;
    nearBottomRef.current = true;
    jumpToBottomRef.current = true;
    setMessages([]);
    setSuggestions([]);
    if (selectedChatId === null) {
      loadGenRef.current += 1;
      return;
    }
    void fetchMessages(selectedChatId, true);
    pollRef.current = setInterval(() => void fetchMessages(selectedChatId), MESSAGE_POLL_MS);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [selectedChatId, fetchMessages]);

  // Auto scroll: only when a new message arrives, and only if the admin is at the bottom
  useEffect(() => {
    const el = scrollRef.current;
    const lastId = messages.length > 0 ? messages[messages.length - 1].id : null;
    if (!el || lastId === prevLastMsgIdRef.current) return;
    prevLastMsgIdRef.current = lastId;
    if (jumpToBottomRef.current) {
      if (lastId !== null) jumpToBottomRef.current = false;
      el.scrollTop = el.scrollHeight;
      nearBottomRef.current = true;
      return;
    }
    if (nearBottomRef.current) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [messages]);

  const handleMessagesScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    nearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };

  const selectChat = useCallback((chat: ChatSummary) => {
    setSelectedSnapshot(chat);
    setStatusOverride(null);
    setSelectedChatId(chat.id);
  }, []);

  // Telegram deep link: /admin/live-chat?id=N opens that chat, whatever the current tab
  useEffect(() => {
    if (!deepLinkId || handledDeepLinkRef.current === deepLinkId) return;
    handledDeepLinkRef.current = deepLinkId;
    void (async () => {
      try {
        const res = await fetch(`/api/live-chat?id=${deepLinkId}`);
        const data = await res.json().catch(() => ({}));
        const chat: ChatSummary | undefined = res.ok ? data.chats?.[0] : undefined;
        if (!chat) {
          toast.error(`Không tìm thấy cuộc hội thoại #${deepLinkId}`);
          return;
        }
        setStatusFilter(chat.status);
        selectChat(chat);
      } catch (err) {
        console.error("Open chat from link error:", err);
      }
    })();
  }, [deepLinkId, selectChat]);

  /** Suggested replies — clicking one only fills the input; the admin still presses "Gửi". */
  const loadSuggestions = async () => {
    const chatId = selectedChatId;
    if (chatId === null || suggestingChatId === chatId) return;
    setSuggestingChatId(chatId);
    try {
      const res = await fetch("/api/admin/live-chat/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId }),
      });
      const data = await res.json().catch(() => ({}));
      if (selectedIdRef.current !== chatId) return; // admin moved to another chat meanwhile
      if (!res.ok) toast.error(data.error || "Không thể tạo gợi ý trả lời");
      setSuggestions(res.ok && Array.isArray(data.suggestions) ? data.suggestions : []);
    } catch (err) {
      console.error("Suggest replies error:", err);
    } finally {
      setSuggestingChatId(prev => (prev === chatId ? null : prev));
    }
  };

  // Send message
  const sendMessage = async () => {
    const text = input.trim();
    if (!text || !selectedChat || sending) return;
    const chatId = selectedChat.id;
    setSending(true);
    try {
      const res = await fetch(`/api/live-chat/${chatId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        // Keep the typed text so the admin can retry
        toast.error(data.error || "Không thể gửi tin nhắn");
        if (data.code === "CHAT_CLOSED") setStatusOverride({ id: chatId, status: "CLOSED" });
        return;
      }
      if (selectedIdRef.current !== chatId) return;
      setInput(prev => (prev.trim() === text ? "" : prev));
      const sent: ChatMessage | undefined = data.message;
      if (sent?.id) {
        nearBottomRef.current = true;
        setMessages(prev => (prev.some(m => m.id === sent.id) ? prev : [...prev, sent]));
      }
      void fetchMessages(chatId);
    } catch (err) {
      console.error("Send message error:", err);
      toast.error("Không thể gửi tin nhắn. Vui lòng thử lại.");
    } finally {
      setSending(false);
    }
  };

  // Actions
  const handleAssign = async (chatId: number) => {
    setAssigningChatId(chatId);
    try {
      const res = await fetch(`/api/live-chat/${chatId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "assign" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Không thể nhận xử lý cuộc hội thoại");
        return;
      }
      setStatusOverride({ id: chatId, status: "ASSIGNED" });
      setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, status: "ASSIGNED" } : c)));
    } catch (err) {
      console.error("Assign chat error:", err);
      toast.error("Không thể nhận xử lý cuộc hội thoại");
    } finally {
      setAssigningChatId(null);
      void fetchChats();
    }
  };

  const handleClose = async (chatId: number) => {
    setClosingChatId(chatId);
    try {
      const res = await fetch(`/api/live-chat/${chatId}/close`, {
        method: "POST",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Không thể đóng cuộc hội thoại");
        return;
      }
      setStatusOverride({ id: chatId, status: "CLOSED" });
      setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, status: "CLOSED" } : c)));
      if (selectedIdRef.current === chatId) void fetchMessages(chatId);
    } catch (err) {
      console.error("Close chat error:", err);
      toast.error("Không thể đóng cuộc hội thoại");
    } finally {
      setClosingChatId(null);
      void fetchChats();
    }
  };

  if (loading) {
    return <LoadingScreen />;
  }

  const unreadTotal = unreadByStatus.OPEN + unreadByStatus.ASSIGNED;
  const suggesting = selectedChatId !== null && suggestingChatId === selectedChatId;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-emerald-600" />
            Live Chat
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            {unreadTotal > 0
              ? `${unreadTotal} tin nhắn chưa đọc${unreadByStatus.assignedToMe > 0 ? ` • ${unreadByStatus.assignedToMe} trong phiên của bạn` : ""}`
              : "Quản lý hội thoại khách hàng"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {(["OPEN", "ASSIGNED", "CLOSED"] as const).map(s => {
            const tabUnread = s === "CLOSED" ? 0 : unreadByStatus[s];
            return (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold uppercase tracking-wide transition-colors ${
                  statusFilter === s
                    ? "bg-emerald-500 text-white"
                    : "border border-slate-200 bg-slate-50/50 text-slate-500 hover:border-slate-300 hover:text-slate-700"
                }`}
              >
                {STATUS_CONFIG[s].label}
                {tabUnread > 0 && (
                  <span className="inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white normal-case">
                    {tabUnread > 99 ? "99+" : tabUnread}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Container */}
      <div className="rounded-lg border border-slate-200/50 bg-white overflow-hidden flex h-[600px]">
        {/* Chat List */}
        <div className={`w-full md:w-[360px] border-r border-slate-200/50 overflow-y-auto ${selectedChat ? "hidden md:block" : ""}`}>
          {chats.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
              <MessageCircle className="w-12 h-12 mb-3 opacity-30" />
              <p className="font-medium text-sm">Không có cuộc hội thoại nào</p>
              <p className="text-xs text-slate-400 mt-1">Đang chờ tin nhắn từ khách hàng...</p>
            </div>
          ) : (
            chats.map(chat => (
              <button
                key={chat.id}
                onClick={() => selectChat(chat)}
                className={`w-full text-left px-4 py-3.5 border-b border-slate-200 hover:bg-slate-50/50 transition ${
                  selectedChatId === chat.id ? "bg-emerald-500/5 border-l-2 border-l-teal-500" : ""
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-600 to-emerald-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {chat.userName?.charAt(0)?.toUpperCase() ?? "K"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-sm text-slate-700 truncate">{chat.userName}</p>
                      <span className="text-[10px] text-slate-400 whitespace-nowrap ml-2">
                        {timeAgo(chat.lastMessageAt)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 truncate mt-0.5">{chat.lastMessage}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${STATUS_CONFIG[chat.status].color}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${STATUS_CONFIG[chat.status].dot}`} />
                        {STATUS_CONFIG[chat.status].label}
                      </span>
                      {chat.unreadCount > 0 && (
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold">
                          {chat.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Chat Detail */}
        <div className={`flex-1 flex flex-col ${!selectedChat ? "hidden md:flex" : ""}`}>
          {!selectedChat ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
              <Bot className="w-16 h-16 mb-4 opacity-20" />
              <p className="font-medium text-lg text-slate-500">Chọn một cuộc hội thoại</p>
              <p className="text-sm text-slate-400">để bắt đầu trả lời khách hàng</p>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="px-4 py-3 border-b border-slate-200/50 bg-slate-50/30 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedChatId(null)}
                    className="md:hidden p-1.5 rounded-xl hover:bg-white transition"
                  >
                    <ChevronLeft className="w-5 h-5 text-slate-500" />
                  </button>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-600 to-emerald-600 flex items-center justify-center text-white font-bold text-xs">
                    {selectedChat.userName?.charAt(0)?.toUpperCase() ?? "K"}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-slate-700">{selectedChat.userName}</p>
                    <p className="text-[11px] text-slate-400">{selectedChat.userEmail}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {selectedChat.status === "OPEN" && (
                    <button
                      onClick={() => handleAssign(selectedChat.id)}
                      disabled={assigningChatId === selectedChat.id || closingChatId === selectedChat.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-100 text-blue-700 text-xs font-medium hover:bg-blue-500/20 disabled:opacity-60 transition"
                    >
                      {assigningChatId === selectedChat.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <UserCheck className="w-3.5 h-3.5" />
                      )}
                      Nhận xử lý
                    </button>
                  )}
                  {selectedChat.status === "ASSIGNED" && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-100 text-blue-700 text-xs font-medium">
                      <UserCheck className="w-3.5 h-3.5" />
                      Đang xử lý
                    </span>
                  )}
                  {selectedChat.status !== "CLOSED" && (
                    <button
                      onClick={() => handleClose(selectedChat.id)}
                      disabled={closingChatId === selectedChat.id || assigningChatId === selectedChat.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-700/40 bg-rose-950/20 text-rose-300 text-xs font-medium hover:bg-rose-950/40 disabled:opacity-60 transition"
                    >
                      {closingChatId === selectedChat.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <ShieldX className="w-3.5 h-3.5" />
                      )}
                      Đóng chat
                    </button>
                  )}
                  <button
                    onClick={() => fetchMessages(selectedChat.id, true)}
                    disabled={refreshingMessages}
                    className="p-1.5 rounded-xl hover:bg-white disabled:opacity-60 transition"
                    title="Refresh"
                  >
                    <RefreshCw className={`w-4 h-4 text-slate-400 ${refreshingMessages ? "animate-spin" : ""}`} />
                  </button>
                </div>
              </div>

              {selectedChat.status === "CLOSED" && (
                <div className="mx-4 mt-3 rounded-lg border border-slate-200/70 bg-slate-50/50 px-3 py-2 text-xs text-slate-500">
                  Phiên chat đã đóng. Chỉ xem lịch sử, không thể gửi thêm tin nhắn.
                </div>
              )}

              {/* Messages */}
              <div ref={scrollRef} onScroll={handleMessagesScroll} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
                {messages.length === 0 && (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    {refreshingMessages ? <Loader2 className="w-4 h-4 animate-spin" /> : "Chưa có tin nhắn trong phiên này."}
                  </div>
                )}
                {messages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.senderType === "USER" ? "justify-start" : "justify-end"}`}>
                    <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                      msg.senderType === "USER"
                        ? "bg-slate-50 border border-slate-200/50 text-slate-600 rounded-bl-sm"
                        : msg.senderType === "AI"
                          ? "bg-purple-500/10 border border-purple-500/20 text-purple-300 rounded-br-sm"
                          : "bg-emerald-500 text-white rounded-br-sm"
                    }`}>
                      {msg.senderType === "AI" && (
                        <div className="flex items-center gap-1 text-[10px] text-purple-600 font-medium mb-1">
                          <Bot className="w-3 h-3" /> AI Auto-reply
                        </div>
                      )}
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                      <div className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                        msg.senderType === "USER" ? "text-slate-400" : msg.senderType === "AI" ? "text-purple-500" : "text-white/60"
                      }`}>
                        <Clock className="w-2.5 h-2.5" />
                        {new Date(msg.createdAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                        {msg.senderType !== "USER" && msg.isRead && <CheckCheck className="w-3 h-3" />}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Input */}
              {selectedChat.status !== "CLOSED" && (
                <div className="border-t border-slate-200/50 bg-slate-50/30 px-4 py-3">
                  <div className="mb-2 flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void loadSuggestions()}
                      disabled={suggesting}
                      className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
                    >
                      {suggesting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                      {suggesting ? "AI đang gợi ý..." : "Gợi ý trả lời"}
                    </button>
                    {suggestions.map((sug, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setInput(sug)}
                        title="Chèn vào ô nhập (chưa gửi)"
                        className="max-w-full truncate rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void sendMessage(); } }}
                      placeholder="Nhập tin nhắn trả lời..."
                      maxLength={2000}
                      className="flex-1 h-10 px-4 rounded-md border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none transition"
                    />
                    <button
                      onClick={() => void sendMessage()}
                      disabled={!input.trim() || sending}
                      className="px-4 h-10 rounded-xl bg-emerald-500 text-white font-medium text-sm hover:bg-emerald-500 disabled:opacity-50 transition flex items-center gap-2"
                    >
                      {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      Gửi
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
