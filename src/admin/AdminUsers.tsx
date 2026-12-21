import { useEffect, useState } from "react";
import { UserX, UserCheck } from "lucide-react";
import { supabase } from "../lib/supabase";

interface UserRow {
  id: string;
  full_name: string;
  role: "admin" | "customer";
  suspended: boolean;
  created_at: string;
  email?: string;
}

export default function AdminUsers() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      // profiles via Data API; emails resolved separately from auth through
      // the profiles' id is not possible client-side, so show what we have
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, role, suspended, created_at")
        .order("created_at", { ascending: true });
      if (error) setError("Couldn't load users.");
      else setUsers(data ?? []);
      setLoading(false);
    })();
  }, []);

  const update = async (id: string, patch: Partial<UserRow>) => {
    const { error } = await supabase.from("profiles").update(patch).eq("id", id);
    if (!error) {
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)));
    } else {
      setError("Couldn't update that user. Make sure your admin account is active.");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-neutral-900">Users</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Promote trusted staff to admin, or suspend accounts. Suspended users lose
        access immediately.
      </p>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading && <div className="mt-6 h-64 animate-pulse rounded-2xl bg-neutral-200" />}

      {!loading && (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-neutral-200 text-left text-xs uppercase tracking-wide text-neutral-500">
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Account status</th>
                <th className="px-4 py-3">Registered</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-neutral-100 last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-neutral-900">
                      {u.full_name || "Unnamed user"}
                    </p>
                    <p className="font-mono text-xs text-neutral-400">{u.id.slice(0, 8)}…</p>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={(e) => update(u.id, { role: e.target.value as UserRow["role"] })}
                      className="rounded-lg border border-neutral-200 bg-neutral-50 px-2 py-1 text-xs font-semibold"
                    >
                      <option value="customer">Customer</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => update(u.id, { suspended: !u.suspended })}
                      className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
                        u.suspended
                          ? "bg-red-100 text-red-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {u.suspended ? (
                        <>
                          <UserX className="h-3.5 w-3.5" /> Suspended
                        </>
                      ) : (
                        <>
                          <UserCheck className="h-3.5 w-3.5" /> Active
                        </>
                      )}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-neutral-500">
                    {new Date(u.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-6 rounded-xl bg-primary-50 p-4 text-sm text-primary-800">
        Role changes take effect the next time that user's session refreshes. Admin
        access is checked on every admin page, and suspended admins lose access
        immediately.
      </div>
    </div>
  );
}
