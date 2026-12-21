import { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../auth/AuthContext";
import PasswordInput from "../components/PasswordInput";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { profile, loading } = useAuth();

  if (!loading && profile) return <Navigate to="/account" replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });

    if (error) {
      if (error.message.toLowerCase().includes("already")) {
        setError("An account with that email already exists. Try signing in instead.");
      } else if (error.message.toLowerCase().includes("password")) {
        setError("Password must be at least 6 characters.");
      } else {
        setError("We couldn't create your account. Please try again in a moment.");
      }
      setBusy(false);
      return;
    }

    if (data.session) {
      navigate("/account");
    } else {
      setNotice("Check your email to confirm your account, then sign in.");
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-extrabold text-neutral-900">Create your account</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Save homes, track searches, and get updates on places you love.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-neutral-700">Full name</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-neutral-700">Email</span>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-neutral-700">Password</span>
            <PasswordInput
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              minLength={6}
            />
            <span className="mt-1 block text-xs text-neutral-400">At least 6 characters.</span>
          </label>
          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          {notice && (
            <p className="rounded-lg bg-primary-50 p-3 text-sm text-primary-800">{notice}</p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-primary-600 py-3 text-sm font-bold text-white transition hover:bg-primary-700 disabled:opacity-60"
          >
            {busy ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-neutral-500">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
