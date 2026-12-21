import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import {
  Home,
  LayoutDashboard,
  MessageSquare,
  RotateCcw,
  Users,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../auth/AuthContext";

const tabs = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/properties", label: "Properties", icon: Home },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/chats", label: "Chats", icon: MessageSquare },
];

export default function AdminShell() {
  const { profile, signOut } = useAuth();
  const [newChats, setNewChats] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const { count } = await supabase
        .from("chat_conversations")
        .select("id", { count: "exact", head: true })
        .eq("status", "open");
      if (!cancelled) setNewChats(count ?? 0);
    };
    load();
    const channel = supabase
      .channel("admin-chat-badges")
      .on("postgres_changes", { event: "*", schema: "public", table: "chat_conversations" }, load)
      .subscribe();
    return () => {
      cancelled = true;
      channel.unsubscribe();
    };
  }, []);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-neutral-100">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row">
        <aside className="lg:w-60 lg:shrink-0">
          <div className="rounded-2xl bg-primary-700 p-5 text-white lg:sticky lg:top-20">
            <p className="text-xs font-bold uppercase tracking-wider text-primary-200">
              Admin dashboard
            </p>
            <p className="mt-1 truncate text-sm font-semibold">{profile?.email}</p>
          </div>
          <nav className="mt-3 flex gap-1 overflow-x-auto lg:mt-4 lg:flex-col">
            {tabs.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? "bg-primary-600 text-white shadow-sm"
                      : "bg-white text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
                {label === "Chats" && newChats > 0 && (
                  <span className="ml-auto rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
                    {newChats}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="mt-3 hidden gap-2 lg:flex lg:flex-col">
            <Link
              to="/"
              className="flex items-center gap-2.5 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-neutral-600 transition hover:text-neutral-900"
            >
              <RotateCcw className="h-4 w-4" />
              Back to site
            </Link>
            <button
              onClick={() => signOut()}
              className="rounded-xl bg-white px-4 py-2.5 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              Sign out
            </button>
          </div>
        </aside>
        <div className="min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
