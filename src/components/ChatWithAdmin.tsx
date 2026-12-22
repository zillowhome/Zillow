import { useEffect, useRef, useState } from "react";
import { MessageSquare, Send, X } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import type { Listing } from "../types";

const GUEST_TOKEN_KEY = "homeseek-guest-token";
const CONV_KEY_PREFIX = "homeseek-chat-conv-";

function getGuestToken(): string {
  let t = localStorage.getItem(GUEST_TOKEN_KEY);
  if (!t) {
    t = crypto.randomUUID();
    localStorage.setItem(GUEST_TOKEN_KEY, t);
  }
  return t;
}

export default function ChatWithAdmin({ listing }: { listing: Listing }) {
  const { user, session } = useAuth();
  const [open, setOpen] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<{ sender: string; body: string; created_at: string }[]>(
    []
  );
  const [input, setInput] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [started, setStarted] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const authFetch = (path: string, init: RequestInit = {}) => {
    const token = getGuestToken();
    return fetch(path, {
      ...init,
      headers: {
        ...init.headers,
        "Content-Type": "application/json",
        apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
        "x-guest-token": token,
        ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
      },
    });
  };

  const restUrl = `${import.meta.env.VITE_SUPABASE_URL}/rest/v1`;

  const openChat = async () => {
    setOpen(true);
    const convKey = `${CONV_KEY_PREFIX}${listing.id}`;
    const existingId = localStorage.getItem(convKey);
    if (existingId) {
      setConversationId(existingId);
      await loadMessages(existingId);
      setStarted(true);
    }
  };

  const loadMessages = async (convId: string) => {
    const res = await authFetch(
      `${restUrl}/chat_messages?conversation_id=eq.${convId}&select=*&order=created_at.asc`
    );
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data)) setMessages(data);
  };

  const startConversation = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);

    const convRes = await authFetch(`${restUrl}/chat_conversations`, {
      method: "POST",
      body: JSON.stringify({
        property_id: listing.id,
        user_id: user?.id ?? null,
        guest_name: user ? null : name || null,
        guest_email: user ? null : email || null,
        guest_token: user ? null : getGuestToken(),
        subject: `Enquiry: ${listing.address}`,
      }),
    });

    if (!convRes.ok) {
      setBusy(false);
      return;
    }

    const [conv] = await convRes.json();
    setConversationId(conv.id);
    localStorage.setItem(`${CONV_KEY_PREFIX}${listing.id}`, conv.id);

    await authFetch(`${restUrl}/chat_messages`, {
      method: "POST",
      body: JSON.stringify({
        conversation_id: conv.id,
        sender: "customer",
        body: `Hi, I'm interested in ${listing.address} (${listing.city}, ${listing.state}) — $${listing.price.toLocaleString()}${
          listing.status === "for_rent" ? "/mo" : ""
        }. ${window.location.origin}/property/${listing.id}`,
      }),
    });

    await loadMessages(conv.id);
    setStarted(true);
    setBusy(false);
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!conversationId || !input.trim()) return;
    setBusy(true);
    const body = input.trim();
    setInput("");

    await authFetch(`${restUrl}/chat_messages`, {
      method: "POST",
      body: JSON.stringify({
        conversation_id: conversationId,
        sender: "customer",
        body,
      }),
    });

    await authFetch(
      `${restUrl}/chat_conversations?id=eq.${conversationId}`,
      {
        method: "PATCH",
        body: JSON.stringify({
          last_message_at: new Date().toISOString(),
          status: "open",
        }),
      }
    );

    await loadMessages(conversationId);
    setBusy(false);
  };

  return (
    <>
      <button
        onClick={openChat}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-neutral-900 py-3 text-sm font-bold text-white transition hover:bg-neutral-700"
      >
        <MessageSquare className="h-4 w-4" />
        Chat with Admin
      </button>

      {open && (
        <div className="fixed bottom-4 right-4 z-50 flex h-[28rem] w-[22rem] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-primary-700 px-4 py-3 text-white">
            <div className="min-w-0">
              <p className="text-sm font-bold">Chat with Admin</p>
              <p className="truncate text-xs text-primary-200">{listing.address}</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-1 hover:bg-primary-600">
              <X className="h-5 w-5" />
            </button>
          </div>

          {!started ? (
            <form onSubmit={startConversation} className="flex flex-1 flex-col gap-3 p-4">
              <p className="text-sm text-neutral-600">
                Ask about this home — the admin team will reply here.
              </p>
              {!user && (
                <>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary-500"
                  />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email"
                    className="rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary-500"
                  />
                </>
              )}
              <button
                type="submit"
                disabled={busy}
                className="mt-auto rounded-full bg-primary-600 py-2.5 text-sm font-bold text-white transition hover:bg-primary-700 disabled:opacity-60"
              >
                {busy ? "Starting…" : "Start chat"}
              </button>
            </form>
          ) : (
            <>
              <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
                {messages.map((m) => (
                  <div key={m.created_at + m.body} className={`flex ${m.sender === "customer" ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm ${
                        m.sender === "customer"
                          ? "rounded-br-sm bg-primary-600 text-white"
                          : "rounded-bl-sm bg-neutral-100 text-neutral-800"
                      }`}
                    >
                      <p>{m.body}</p>
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>
              <form onSubmit={send} className="flex gap-2 border-t border-neutral-200 p-3">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type a message…"
                  className="flex-1 rounded-full border border-neutral-300 px-4 py-2 text-sm outline-none focus:border-primary-500"
                />
                <button
                  type="submit"
                  disabled={busy || !input.trim()}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-600 text-white transition hover:bg-primary-700 disabled:opacity-50"
                  aria-label="Send"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </>
  );
}
