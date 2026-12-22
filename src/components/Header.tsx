import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Building2,
  ChevronDown,
  ChevronRight,
  HardHat,
  Heart,
  HomeIcon,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MapPin,
  MessageSquare,
  Menu,
  Percent,
  Search,
  User,
  Users,
  X,
} from "lucide-react";
import { useFavorites } from "../favorites/FavoritesContextInner";
import { useSearch } from "../search/SearchContext";
import { useAuth } from "../auth/AuthContext";

const navItems = [
  { to: "/buy", label: "Buy", icon: HomeIcon },
  { to: "/rent", label: "Rent", icon: KeyRound },
  { to: "/sell", label: "Sell", icon: Building2 },
  { to: "/new-construction", label: "New Construction", icon: HardHat },
  { to: "/agents", label: "Find an Agent", icon: Users },
  { to: "/mortgage", label: "Mortgage", icon: Percent },
];

export default function Header() {
  const { count } = useFavorites();
  const { filters, setFilters } = useSearch();
  const { profile, signOut } = useAuth();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters({ ...filters, query });
    navigate("/search");
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-3 py-2 text-sm font-semibold transition ${
      isActive
        ? "bg-primary-50 text-primary-700"
        : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
    }`;

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <MapPin className="h-7 w-7 text-primary-600" strokeWidth={2.4} />
            <span className="text-xl font-extrabold tracking-tight text-neutral-900">
              Zillow <span className="text-primary-600">Mobile Homes</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex">
            {navItems.map(({ to, label }) => (
              <NavLink key={to} to={to} className={linkClass}>
                {label}
              </NavLink>
            ))}
          </nav>

          <form onSubmit={submit} className="ml-auto hidden xl:block">
            <div className="relative w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search city or address"
                className="w-full rounded-full border border-neutral-300 bg-neutral-50 py-2 pl-9 pr-4 text-sm text-neutral-800 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-200"
              />
            </div>
          </form>

          <nav className="ml-auto flex items-center gap-1 xl:ml-0">
            <NavLink
              to="/favorites"
              className={({ isActive }) =>
                `flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold transition ${
                  isActive
                    ? "bg-primary-50 text-primary-700"
                    : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
                }`
              }
            >
              <Heart
                className={`h-4 w-4 ${count > 0 ? "fill-red-500 text-red-500" : ""}`}
              />
              <span className="hidden sm:inline">Saved</span>
              {count > 0 && (
                <span className="rounded-full bg-red-500 px-1.5 text-xs font-bold text-white">
                  {count}
                </span>
              )}
            </NavLink>
              {profile?.role === "customer" && (
                <NavLink to="/account/chats" className={linkClass}>
                  <MessageSquare className="h-4 w-4" />
                  Chats
                </NavLink>
              )}
              {profile ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-full border border-neutral-200 py-1.5 pl-1.5 pr-3 transition hover:border-primary-300 hover:bg-primary-50"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-600 text-xs font-extrabold text-white">
                    {(profile.full_name || profile.email || "U")
                      .trim()[0]
                      .toUpperCase()}
                  </span>
                  <span className="hidden max-w-24 truncate text-sm font-semibold text-neutral-700 sm:block">
                    {profile.full_name || "Account"}
                  </span>
                  <ChevronDown className="h-4 w-4 text-neutral-400" />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 overflow-hidden rounded-xl border border-neutral-200 bg-white py-1 shadow-xl">
                    <div className="border-b border-neutral-100 px-4 py-2.5">
                      <p className="truncate text-sm font-bold text-neutral-900">
                        {profile.full_name || "Account"}
                      </p>
                      <p className="truncate text-xs text-neutral-500">{profile.email}</p>
                    </div>
                    <NavLink
                      to="/account"
                      onClick={() => setUserMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold transition hover:bg-neutral-100 ${
                          isActive ? "text-primary-700" : "text-neutral-700"
                        }`
                      }
                    >
                      <LayoutDashboard className="h-4 w-4 text-neutral-400" />
                      My account
                    </NavLink>
                    <button
                      onClick={async () => {
                        setUserMenuOpen(false);
                        await signOut();
                        navigate("/");
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-semibold text-neutral-700 transition hover:bg-neutral-100"
                    >
                      <LogOut className="h-4 w-4 text-neutral-400" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden rounded-full px-3 py-2 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900 sm:block"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="hidden rounded-full bg-primary-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-primary-700 sm:block"
                >
                  Get Started
                </Link>
              </>
            )}
            <button
              onClick={() => setMenuOpen(true)}
              className="rounded-full p-2 text-neutral-700 transition hover:bg-neutral-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </button>
          </nav>
        </div>
      </header>

      {/* Mobile slide-out menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-neutral-900/50 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute right-0 top-0 flex h-full w-80 max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
              <span className="flex items-center gap-2 font-extrabold text-neutral-900">
                <MapPin className="h-5 w-5 text-primary-600" />
                Menu
              </span>
              <button
                onClick={() => setMenuOpen(false)}
                className="rounded-full p-2 text-neutral-500 transition hover:bg-neutral-100"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                      isActive
                        ? "bg-primary-50 text-primary-700"
                        : "text-neutral-700 hover:bg-neutral-100"
                    }`
                  }
                >
                  <Icon className="h-5 w-5 text-neutral-400" />
                  {label}
                  <ChevronRight className="ml-auto h-4 w-4 text-neutral-300" />
                </NavLink>
              ))}
              <div className="my-3 border-t border-neutral-200" />
              <NavLink
                to="/favorites"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-100"
              >
                <Heart className="h-5 w-5 text-neutral-400" />
                Saved Homes
                {count > 0 && (
                  <span className="ml-auto rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
                    {count}
                  </span>
                )}
              </NavLink>
              {profile?.role === "customer" && (
                <NavLink
                  to="/account/chats"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-100"
                >
                  <MessageSquare className="h-5 w-5 text-neutral-400" />
                  Chats
                  <ChevronRight className="ml-auto h-4 w-4 text-neutral-300" />
                </NavLink>
              )}
              <NavLink to="/affordability"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-100"
              >
                <Percent className="h-5 w-5 text-neutral-400" />
                Affordability
              </NavLink>
              <NavLink
                to="/about"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-100"
              >
                <User className="h-5 w-5 text-neutral-400" />
                About
              </NavLink>
              <NavLink
                to="/contact"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-100"
              >
                <ChevronRight className="h-5 w-5 text-neutral-400" />
                Contact
              </NavLink>
            </nav>
            <div className="border-t border-neutral-200 p-4 pb-20">
              {profile ? (
                <div className="flex flex-col gap-2">
                  <Link
                    to="/account"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-full bg-primary-600 py-2.5 text-center text-sm font-bold text-white transition hover:bg-primary-700"
                  >
                    My account
                  </Link>
                  <button
                    onClick={async () => {
                      setMenuOpen(false);
                      await signOut();
                      navigate("/");
                    }}
                    className="rounded-full border border-neutral-300 py-2.5 text-center text-sm font-bold text-neutral-700 transition hover:border-red-300 hover:text-red-600"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 rounded-full border border-neutral-300 py-2.5 text-center text-sm font-bold text-neutral-700 transition hover:border-primary-400"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 rounded-full bg-primary-600 py-2.5 text-center text-sm font-bold text-white transition hover:bg-primary-700"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
