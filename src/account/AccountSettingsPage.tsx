import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Save } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../auth/AuthContext";

export default function AccountSettingsPage() {
  const { profile } = useAuth();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (profile) setName(profile.full_name);
  }, [profile]);

  if (!profile) return null;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: name })
      .eq("id", profile.id);
    setSaving(false);
    if (error) {
      setError("We couldn't save your changes. Please try again.");
      return;
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="rounded-2xl border border-neutral-200 bg-white p-6">
        <h2 className="text-lg font-bold text-neutral-900">Profile</h2>
        <p className="mt-1 text-sm text-neutral-500">
          Signed in as{" "}
          <span className="font-semibold">{profile.email ?? "your account"}</span>
        </p>
        <form onSubmit={save} className="mt-4 space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-neutral-700">Full name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
            />
          </label>
          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          {saved && (
            <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
              Profile updated.
            </p>
          )}
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-full bg-primary-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-primary-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving…" : "Save changes"}
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white p-6">
        <h2 className="text-lg font-bold text-neutral-900">Session</h2>
        <p className="mt-1 text-sm text-neutral-500">
          Sign out of HomeSeek on this device.
        </p>
        <button
          onClick={async () => {
            await supabase.auth.signOut();
            navigate("/");
          }}
          className="mt-4 flex items-center gap-2 rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-bold text-neutral-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );
}
