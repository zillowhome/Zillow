import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { Heart, LogOut, MessageSquare, Search, User } from "lucide-react";
import Footer from "../components/Footer";
import { useAuth } from "../auth/AuthContext";
import { useEffect } from "react";

const links = [
  { to: "/account", label: "Overview", icon: User, end: true },
  { to: "/account/saved-homes", label: "Saved homes", icon: Heart },
  { to: "/account/chats", label: "Chats", icon: MessageSquare },
  { to: "/account/settings", label: "Settings", icon: LogOut },
];

export default function AccountLayout() {
  const { profile, loading, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !profile) navigate("/login");
  }, [loading, profile, navigate]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="h-40 animate-pulse rounded-2xl bg-neutral-200" />
      </div>
    );
  }

  if (!profile) return null;

  const firstName = profile.full_name.split(" ")[0] || "there";

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-neutral-900">
              Welcome back, {firstName}
            </h1>
            <p className="mt-1 text-sm text-neutral-500">
              {profile.role === "admin" ? "Administrator" : "Member"} · {profile.full_name}
            </p>
          </div>
          <button
            onClick={async () => {
              await signOut();
              navigate("/");
            }}
            className="flex items-center gap-2 rounded-full border border-neutral-300 px-4 py-2 text-sm font-bold text-neutral-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>

        <nav className="mt-6 flex gap-1 overflow-x-auto rounded-xl border border-neutral-200 bg-white p-1.5">
          {links.map(({ to, label, icon: Icon, ...rest }) => (
            <NavLink
              key={to}
              to={to}
              end={"end" in rest ? rest.end : false}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  isActive ? "bg-primary-600 text-white" : "text-neutral-600 hover:bg-neutral-100"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-6">
          <Outlet />
        </div>
      </div>
      <Footer />
    </div>
  );
}

export function AccountOverview() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Link
        to="/account/saved-homes"
        className="rounded-2xl border border-neutral-200 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-lg"
      >
        <Heart className="h-6 w-6 text-red-500" />
        <p className="mt-3 font-bold text-neutral-900">Saved homes</p>
        <p className="mt-1 text-sm text-neutral-500">
          Revisit the listings you hearted while browsing.
        </p>
      </Link>
      <Link
        to="/search"
        className="rounded-2xl border border-neutral-200 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-lg"
      >
        <Search className="h-6 w-6 text-primary-600" />
        <p className="mt-3 font-bold text-neutral-900">Continue searching</p>
        <p className="mt-1 text-sm text-neutral-500">
          Jump back into the map and find your next place.
        </p>
      </Link>
      <Link
        to="/account/settings"
        className="rounded-2xl border border-neutral-200 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-lg"
      >
        <User className="h-6 w-6 text-neutral-500" />
        <p className="mt-3 font-bold text-neutral-900">Account settings</p>
        <p className="mt-1 text-sm text-neutral-500">
          Update your name or sign out of your account.
        </p>
      </Link>
    </div>
  );
}
