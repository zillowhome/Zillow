import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Home, MessageSquare, Users } from "lucide-react";
import { supabase } from "../lib/supabase";

interface Stats {
  listings: number;
  published: number;
  users: number;
  openChats: number;
  contactMessages: number;
}

export default function AdminOverview() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const [listings, users, chats, contacts] = await Promise.all([
        supabase.from("listings").select("id, published", { count: "exact" }),
        supabase.from("profiles").select("id", { count: "exact" }),
        supabase.from("chat_conversations").select("id", { count: "exact" }).eq("status", "open"),
        supabase.from("contact_messages").select("id", { count: "exact" }).eq("status", "new"),
      ]);
      if (listings.error || users.error || chats.error || contacts.error) {
        setError("Some stats couldn't load.");
      }
      const rows: { id: string; published: boolean }[] = listings.data ?? [];
      setStats({
        listings: rows.length,
        published: rows.filter((r) => r.published).length,
        users: users.count ?? 0,
        openChats: chats.count ?? 0,
        contactMessages: contacts.count ?? 0,
      });
    })();
  }, []);

  const cards = [
    { icon: Home, label: "Total listings", value: stats?.listings, to: "/admin/properties", sub: `${stats?.published ?? 0} published` },
    { icon: Users, label: "Users", value: stats?.users, to: "/admin/users", sub: "Registered accounts" },
    { icon: MessageSquare, label: "Open chats", value: stats?.openChats, to: "/admin/chats", sub: "Awaiting response" },
    { icon: Eye, label: "New contact messages", value: stats?.contactMessages, to: "/admin/chats", sub: "From the contact form" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-neutral-900">Overview</h1>
      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ icon: Icon, label, value, to, sub }) => (
          <Link
            key={label}
            to={to}
            className="rounded-2xl border border-neutral-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <Icon className="h-5 w-5 text-primary-600" />
            <p className="mt-3 text-3xl font-extrabold text-neutral-900">
              {value ?? "—"}
            </p>
            <p className="text-sm font-semibold text-neutral-700">{label}</p>
            <p className="text-xs text-neutral-400">{sub}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-6">
        <h2 className="font-bold text-neutral-900">Quick actions</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            to="/admin/properties/new"
            className="rounded-full bg-primary-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-primary-700"
          >
            + Add a listing
          </Link>
          <Link
            to="/admin/properties"
            className="rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-bold text-neutral-700 transition hover:border-primary-400"
          >
            Manage listings
          </Link>
          <Link
            to="/admin/chats"
            className="rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-bold text-neutral-700 transition hover:border-primary-400"
          >
            Respond to chats
          </Link>
        </div>
      </div>
    </div>
  );
}
