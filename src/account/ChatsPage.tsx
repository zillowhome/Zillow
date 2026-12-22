import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, MessageSquare, Send } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { supabase } from "../lib/supabase";

interface Conversation {
  id: string;
  property_id: string | null;
  subject: string;
  status: "open" | "pending" | "resolved";
  last_message_at: string;
  created_at: string;
}

interface ChatMessage {
  id: string;
  conversation_id: string;
  sender: "customer" | "admin";
  body: string;
  created_at: string;
}

export default function ChatsPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const loadConversations = useCallback(async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("chat_conversations")
      .select("id, property_id, subject, status, last_message_at, created_at")
      .eq("user_id", user.id)
      .order("last_message_at", { ascending: false });

    if (error) {
      setError("Unable to load your conversations.");
    } else {
      setConversations(data ?? []);
    }

    setLoading(false);
  }, [user]);

  const loadMessages = useCallback(async (conversationId: string) => {
    const { data, error } = await supabase
      .from("chat_messages")
      .select("*")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });

    if (!error) setMessages(data ?? []);
  }, []);

  useEffect(() => {
    loadConversations();

    if (!user) return;

    const channel = supabase
      .channel(`customer-chat-list-${user.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "chat_conversations", filter: `user_id=eq.${user.id}` },
        () => loadConversations()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, loadConversations]);

  useEffect(() => {
    if (!selected) {
      setMessages([]);
      return;
    }

    loadMessages(selected.id);

    const channel = supabase
      .channel(`customer-chat-${selected.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "chat_messages", filter: `conversation_id=eq.${selected.id}` },
        () => loadMessages(selected.id)
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selected, loadMessages]);

  const sendReply = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selected || !reply.trim() || sending) return;

    setSending(true);
    setError("");

    const { error } = await supabase.from("chat_messages").insert({
      conversation_id: selected.id,
      sender: "customer",
      body: reply.trim(),
    });

    if (error) {
      setError("Your message could not be sent. Please try again.");
    } else {
      setReply("");
      await loadMessages(selected.id);
    }

    setSending(false);
  };

  if (loading) {
    return <div className="h-48 animate-pulse rounded-2xl bg-neutral-100" />;
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
      <section className={`${selected ? "hidden lg:block" : ""} overflow-hidden rounded-2xl border border-neutral-200 bg-white`}>
        <div className="border-b border-neutral-200 p-4">
          <h2 className="font-bold text-neutral-900">Your conversations</h2>
          <p className="mt-1 text-sm text-neutral-500">Messages with the property support team.</p>
        </div>

        {conversations.length === 0 ? (
          <div className="p-8 text-center">
            <MessageSquare className="mx-auto h-9 w-9 text-neutral-300" />
            <p className="mt-3 font-semibold text-neutral-700">No conversations yet</p>
            <p className="mt-1 text-sm text-neutral-500">When you contact us about a property, your chats will appear here.</p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                onClick={() => setSelected(conversation)}
                className={`w-full p-4 text-left transition hover:bg-neutral-50 ${selected?.id === conversation.id ? "bg-primary-50" : ""}`}
              >
                <p className="truncate text-sm font-bold text-neutral-900">{conversation.subject}</p>
                <p className="mt-1 text-xs text-neutral-500">
                  {new Date(conversation.last_message_at).toLocaleDateString()}
                </p>
                <span className={`mt-2 inline-block rounded-full px-2 py-1 text-xs font-semibold ${
                  conversation.status === "resolved"
                    ? "bg-neutral-100 text-neutral-600"
                    : "bg-green-50 text-green-700"
                }`}>
                  {conversation.status}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className={`${selected ? "" : "hidden lg:flex"} min-h-[480px] flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white`}>
        {selected ? (
          <>
            <div className="flex items-center gap-3 border-b border-neutral-200 p-4">
              <button onClick={() => setSelected(null)} className="rounded-lg p-2 hover:bg-neutral-100 lg:hidden" aria-label="Back to conversations">
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h2 className="truncate font-bold text-neutral-900">{selected.subject}</h2>
                <p className="text-xs text-neutral-500">Property support</p>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto bg-neutral-50 p-4">
              {messages.length === 0 && (
                <p className="py-10 text-center text-sm text-neutral-500">No messages in this conversation yet.</p>
              )}

              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.sender === "customer" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    message.sender === "customer"
                      ? "rounded-br-md bg-primary-600 text-white"
                      : "rounded-bl-md border border-neutral-200 bg-white text-neutral-800"
                  }`}>
                    <p className="whitespace-pre-wrap break-words text-sm">{message.body}</p>
                    <p className={`mt-1 text-right text-[10px] ${message.sender === "customer" ? "text-white/70" : "text-neutral-400"}`}>
                      {new Date(message.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={sendReply} className="flex gap-2 border-t border-neutral-200 p-3">
              <input
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Write a message..."
                className="min-w-0 flex-1 rounded-full border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-primary-500"
              />
              <button
                type="submit"
                disabled={!reply.trim() || sending}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-600 text-white disabled:opacity-50"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="hidden flex-1 flex-col items-center justify-center p-8 text-center lg:flex">
            <MessageSquare className="h-12 w-12 text-neutral-300" />
            <h3 className="mt-4 font-bold text-neutral-800">Your messages</h3>
            <p className="mt-1 text-sm text-neutral-500">Choose a conversation to read and reply.</p>
          </div>
        )}
      </section>

      {error && <p className="text-sm text-red-600 lg:col-span-2">{error}</p>}
    </div>
  );
}
