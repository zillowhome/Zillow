import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Plus, Star, Trash2 } from "lucide-react";
import { supabase } from "../lib/supabase";
import { formatFullPrice } from "../lib/format";
import { invalidateListings } from "../lib/useListings";
import type { Listing } from "../types";

export default function AdminProperties() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Listing | null>(null);
  const [busy, setBusy] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  const load = async () => {
    const { data, error } = await supabase
      .from("listings")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) setError("Couldn't load listings.");
    else setListings(data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const toggle = async (listing: Listing, patch: Partial<Listing>) => {
    const { error } = await supabase
      .from("listings")
      .update(patch)
      .eq("id", listing.id);
    if (!error) {
      setListings((prev) =>
        prev.map((l) => (l.id === listing.id ? { ...l, ...patch } : l))
      );
      invalidateListings();
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    const { error } = await supabase
      .from("listings")
      .delete()
      .eq("id", deleting.id);
    setBusy(false);
    if (!error) {
      setListings((prev) => prev.filter((l) => l.id !== deleting.id));
      invalidateListings();
      setDeleting(null);
    }
  };

  const filtered = listings.filter((l) =>
    `${l.address} ${l.city} ${l.state}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-neutral-900">Properties</h1>
        <Link
          to="/admin/properties/new"
          className="flex items-center gap-1.5 rounded-full bg-primary-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-primary-700"
        >
          <Plus className="h-4 w-4" />
          Add listing
        </Link>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by address or city…"
        className="mt-4 w-full max-w-md rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
      />

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading && <div className="mt-6 h-64 animate-pulse rounded-2xl bg-neutral-200" />}

      {!loading && (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-neutral-200 text-left text-xs uppercase tracking-wide text-neutral-500">
                <th className="px-4 py-3">Property</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Published</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id} className="border-b border-neutral-100 last:border-0">
                  <td className="px-4 py-3">
  {(() => {
    const photo = l.photo_url || (l as Listing & { photo_urls?: string[] }).photo_urls?.[0];
    return (
      <div className="flex items-center gap-3">
        {photo ? (
          <button type="button" onClick={() => setPreviewPhoto(photo)} className="shrink-0 overflow-hidden rounded-lg">
            <img src={photo} alt={l.address} className="h-16 w-20 object-cover" />
          </button>
        ) : (
          <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-xs text-neutral-400">No photo</div>
        )}
        <div>
          <p className="font-semibold text-neutral-900">{l.address}</p>
          <p className="text-xs text-neutral-500">{l.city}, {l.state} · {l.property_type}</p>
        </div>
      </div>
    );
  })()}
</td>
                  <td className="px-4 py-3 font-semibold">
                    {formatFullPrice(l.price)}
                    {l.status === "for_rent" && <span className="text-xs text-neutral-400">/mo</span>}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={l.status}
                      onChange={(e) => toggle(l, { status: e.target.value as Listing["status"] })}
                      className="rounded-lg border border-neutral-200 bg-neutral-50 px-2 py-1 text-xs font-semibold"
                    >
                      <option value="for_sale">For sale</option>
                      <option value="for_rent">For rent</option>
                      <option value="sold">Sold</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggle(l, { published: !l.published })}
                      className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                        l.published
                          ? "bg-green-100 text-green-700"
                          : "bg-neutral-200 text-neutral-500"
                      }`}
                    >
                      {l.published ? "Live" : "Hidden"}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggle(l, { featured: !l.featured })}
                      aria-label="Toggle featured"
                    >
                      <Star
                        className={`h-5 w-5 transition ${
                          l.featured
                            ? "fill-amber-400 text-amber-400"
                            : "text-neutral-300 hover:text-amber-300"
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        to={`/admin/properties/${l.id}/edit`}
                        className="rounded-lg p-2 text-neutral-500 transition hover:bg-primary-50 hover:text-primary-700"
                        aria-label="Edit listing"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => setDeleting(l)}
                        className="rounded-lg p-2 text-neutral-500 transition hover:bg-red-50 hover:text-red-600"
                        aria-label="Delete listing"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="p-8 text-center text-sm text-neutral-500">No listings match.</p>
          )}
        </div>
      )}

      {previewPhoto && (
  <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4" onClick={() => setPreviewPhoto(null)}>
    <button type="button" onClick={() => setPreviewPhoto(null)} className="absolute right-5 top-5 rounded-full bg-white px-4 py-2 text-sm font-bold text-neutral-900">Close</button>
    <img src={previewPhoto} alt="Full property preview" onClick={(e) => e.stopPropagation()} className="max-h-[85vh] max-w-full rounded-xl object-contain shadow-2xl" />
  </div>
)}

{deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-neutral-900/50" onClick={() => setDeleting(null)} />
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-neutral-900">Delete this listing?</h2>
            <p className="mt-2 text-sm text-neutral-600">
              <span className="font-semibold">{deleting.address}</span> will be permanently
              removed. This can't be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeleting(null)}
                className="rounded-full border border-neutral-300 px-5 py-2 text-sm font-bold text-neutral-700"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={busy}
                className="rounded-full bg-red-600 px-5 py-2 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {busy ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
