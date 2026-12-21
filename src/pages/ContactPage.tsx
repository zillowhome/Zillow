import { useState } from "react";
import { CheckCircle2, Mail, MapPin, MessageSquare } from "lucide-react";
import Footer from "../components/Footer";
import { supabase } from "../lib/supabase";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError(null);
    const { error } = await supabase.from("contact_messages").insert(form);
    if (error) {
      setError("We couldn't send your message. Please try again in a moment.");
      setSending(false);
      return;
    }
    setSent(true);
    setSending(false);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-extrabold text-neutral-900">Contact us</h1>
        <p className="mt-1 text-neutral-500">
          Questions about a listing, buying, or renting? Send us a note and the team
          will get back to you.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            {[
              { icon: Mail, title: "Email", text: "hello@homeseek.example" },
              { icon: MessageSquare, title: "Chat", text: "Use the Chat with Admin button on any listing for the fastest response." },
              { icon: MapPin, title: "Coverage", text: "New York, California, Florida, Texas, Illinois, Georgia, and Arizona (demo data)." },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-3 rounded-xl border border-neutral-200 bg-white p-4">
                <Icon className="h-5 w-5 shrink-0 text-primary-600" />
                <div>
                  <p className="font-bold text-neutral-900">{title}</p>
                  <p className="text-sm text-neutral-500">{text}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-6 lg:col-span-3">
            {sent ? (
              <div className="flex flex-col items-center gap-3 py-10 text-center">
                <CheckCircle2 className="h-10 w-10 text-accent-500" />
                <p className="text-lg font-bold text-neutral-900">Message sent</p>
                <p className="text-sm text-neutral-500">
                  Thanks for reaching out — we'll reply to {form.email} soon.
                </p>
                <button
                  onClick={() => {
                    setSent(false);
                    setForm({ name: "", email: "", subject: "", message: "" });
                  }}
                  className="mt-2 text-sm font-semibold text-primary-600 hover:text-primary-700"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block text-sm font-semibold text-neutral-700">Name</span>
                    <input
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-sm font-semibold text-neutral-700">Email</span>
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="mb-1 block text-sm font-semibold text-neutral-700">Subject</span>
                  <input
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm font-semibold text-neutral-700">Message</span>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                  />
                </label>
                {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full rounded-full bg-primary-600 py-3 text-sm font-bold text-white transition hover:bg-primary-700 disabled:opacity-60"
                >
                  {sending ? "Sending…" : "Send message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
