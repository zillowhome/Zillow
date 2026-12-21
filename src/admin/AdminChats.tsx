import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import { supabase } from "../lib/supabase";

interface Conversation {
  id: string;
  property_id: string | null;
  user_id: string | null;
  guest_name: string | null;
  guest_email: string | null;
  subject: string;
  status: "open" | "pending" | "resolved";
  last_message_at: string;
  created_at: string;
}

interface Message {
  id: string;
  conversation_id: string;
  sender: "customer" | "admin";
  body: string;
  created_at: string;
}

const statusStyles: Record<Conversation["status"], string> = {
  open: "bg-blue-100 text-blue-700",
  pending: "bg-amber-100 text-amber-700",
  resolved: "bg-green-100 text-green-700",
};

export default function AdminChats() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase
        .from("chat_conversations")
        .select("*")
        .order("last_message_at", { ascending: false });
      if (!error) setConversations((data ?? []) as Conversation[]);
      setLoading(false);
    };
    load();

    const channel = supabase
      .channel("admin-chats")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "chat_conversations" },
        () => load()
      )
      .subscribe();
    return () => {
      channel.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      return;
    }
    let cancelled = false;

    const load = async () => {
      const { data } = await supabase
        .from("chat_messages")
        .select("*")
        .eq("conversation_id", selectedId)
        .order("created_at", { ascending: true });
      if (!cancelled) setMessages((data ?? []) as Message[]);
    };
    load();

    const channel = supabase
      .channel(`admin-chat-${selectedId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `conversation_id=eq.${selectedId}`,
        },
        (payload) => {
          const row = payload.new as Message;
          setMessages((prev) =>
            prev.some((m) => m.id === row.id) ? prev : [...prev, row]
          );
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      channel.unsubscribe();
    };
  }, [selectedId]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !reply.trim()) return;
    setSending(true);
    await supabase.from("chat_messages").insert({
      conversation_id: selectedId,
      sender: "admin",
      body: reply.trim(),
    });
    await supabase
      .from("chat_conversations")
      .update({ last_message_at: new Date().toISOString() })
      .eq("id", selectedId);
    setReply("");
    setSending(false);
  };

  const setStatus = async (c: Conversation, status: Conversation["status"]) => {
    await supabase.from("chat_conversations").update({ status }).eq("id", c.id);
    setConversations((prev) =>
      prev.map((x) => (x.id === c.id ? { ...x, status } : x))
    );
  };

  const selected = conversations.find((c) => c.id === selectedId);

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-neutral-900">Chats</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Messages from visitors and customers. New messages appear live.
      </p>

      {loading && <div className="mt-6 h-96 animate-pulse rounded-2xl bg-neutral-200" />}

      {!loading && conversations.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center">
          <p className="font-semibold text-neutral-700">No conversations yet</p>
          <p className="mt-1 text-sm text-neutral-500">
            When someone uses "Chat with Admin" on a listing, it appears here.
          </p>
        </div>
      )}

      {!loading && conversations.length > 0 && (
        <div className="mt-4 grid gap-4 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
              {conversations.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full border-b border-neutral-100 p-4 text-left transition last:border-0 ${
                    selectedId === c.id ? "bg-primary-50" : "hover:bg-neutral-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-bold text-neutral-900">
                      {c.guest_name || c.guest_email || "Customer"}
                    </p>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${statusStyles[c.status]}`}>
                      {c.status}
                    </span>
                  </div>
                  <p className="truncate text-sm text-neutral-500">{c.subject}</p>
                  <p className="mt-1 text-xs text-neutral-400">
                    {new Date(c.last_message_at).toLocaleString()}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex max-h-[70vh] flex-col rounded-2xl border border-neutral-200 bg-white lg:col-span-3">
            {selected ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 p-4">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-neutral-900">
                      {selected.guest_name || selected.guest_email || "Customer"}
                    </p>
                    {selected.guest_email && (
                      <p className="truncate text-xs text-neutral-500">{selected.guest_email}</p>
                    )}
                  </div>
                  <select
                    value={selected.status}
                    onChange={(e) => setStatus(selected, e.target.value as Conversation["status"])}
                    className="rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-xs font-semibold"
                  >
                    <option value="open">Open</option>
                    <option value="pending">Pending</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex ${m.sender === "admin" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                          m.sender === "admin"
                            ? "rounded-br-sm bg-primary-600 text-white"
                            : "rounded-bl-sm bg-neutral-100 text-neutral-800"
                        }`}
                      >
                        <p>{m.body}</p>
                        <p
                          className={`mt-1 text-[10px] ${
                            m.sender === "admin" ? "text-primary-200" : "text-neutral-400"
                          }`}
                        >
                          {new Date(m.created_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                  {messages.length === 0 && (
                    <p className="py-8 text-center text-sm text-neutral-400">
                      No messages yet.
                    </p>
                  )}
                </div>

                <form onSubmit={send} className="flex gap-2 border-t border-neutral-200 p-3">
                  <input
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder="Type a reply…"
                    className="flex-1 rounded-full border border-neutral-300 px-4 py-2 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                  />
                  <button
                    type="submit"
                    disabled={sending || !reply.trim()}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-600 text-white transition hover:bg-primary-700 disabled:opacity-50"
                    aria-label="Send reply"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center p-10 text-center text-sm text-neutral-400">
                Select a conversation to read and reply.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
