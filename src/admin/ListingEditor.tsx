import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, UploadCloud, X } from "lucide-react";
import { supabase } from "../lib/supabase";
import { invalidateListings } from "../lib/useListings";
import type { Listing, ListingStatus } from "../types";

const empty: Omit<Listing, "id" | "created_at"> = {
  address: "",
  city: "",
  state: "",
  zip: "",
  price: 0,
  beds: 0,
  baths: 0,
  sqft: 0,
  lot_acres: null,
  year_built: new Date().getFullYear(),
  property_type: "Single-family",
  status: "for_sale",
  lat: 39.5,
  lng: -98.35,
  description: "",
  photo_url: "",
  photo_urls: [],
  agent_name: "",
  agent_phone: "",
  hoa_monthly: null,
  featured: false,
  published: true,
};

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-neutral-700">{label}</span>
      {children}
    </label>
  );
}

const inputCls =
  "w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200";

export default function ListingEditor() {
  const { id } = useParams<{ id: string }>();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState<any>(empty);
  const [loading, setLoading] = useState(editing);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  // Defer Storage deletion until the listing save succeeds. This prevents a
  // cancelled edit from leaving the saved listing with broken photo URLs.
  const [photosPendingDeletion, setPhotosPendingDeletion] = useState<string[]>([]);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const { data, error } = await supabase
        .from("listings")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error || !data) {
        setError("Listing not found.");
      } else {
        setForm({ ...data, photo_urls: Array.isArray(data.photo_urls) && data.photo_urls.length ? data.photo_urls : data.photo_url ? [data.photo_url] : [] });
      }
      setLoading(false);
    })();
  }, [id]);

  const set = (patch: Record<string, unknown>) => setForm({ ...form, ...patch });

  const uploadPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    setError(null);
    setUploading(true);
    const uploaded: string[] = [];
    const uploadedPaths: string[] = [];
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) {
          throw new Error(`${file.name} is not an image.`);
        }
        if (file.size > 8 * 1024 * 1024) {
          throw new Error(`${file.name} is larger than 8 MB.`);
        }
        const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const safeExtension = /^[a-z0-9]{1,5}$/.test(extension) ? extension : "jpg";
        const path = `${crypto.randomUUID()}.${safeExtension}`;
        const { error: uploadError } = await supabase.storage
          .from("property-images")
          .upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type });
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from("property-images").getPublicUrl(path);
        uploaded.push(data.publicUrl);
        uploadedPaths.push(path);
      }
      const current = Array.isArray(form.photo_urls) ? form.photo_urls : [];
      const next = [...current, ...uploaded];
      set({ photo_urls: next, photo_url: next[0] || "" });
    } catch (uploadError) {
      // Roll back any files uploaded earlier in this same batch.
      if (uploadedPaths.length) {
        await supabase.storage.from("property-images").remove(uploadedPaths);
      }
      setError(uploadError instanceof Error ? uploadError.message : "Photo upload failed. Check the property-images storage bucket and admin permissions.");
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (url: string) => {
    const next = (Array.isArray(form.photo_urls) ? form.photo_urls : []).filter((item: string) => item !== url);
    set({ photo_urls: next, photo_url: next[0] || "" });
    const marker = "/storage/v1/object/public/property-images/";
    if (url.includes(marker)) {
      setPhotosPendingDeletion((current) => current.includes(url) ? current : [...current, url]);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const payload = {
      ...form,
      photo_url:
        form.photo_url ||
        (Array.isArray(form.photo_urls) && form.photo_urls[0]) ||
        "",
      price: Number(form.price),
      beds: Number(form.beds),
      baths: Number(form.baths),
      sqft: Number(form.sqft),
      year_built: Number(form.year_built),
    };

    const result = editing
      ? await supabase.from("listings").update(payload).eq("id", id)
      : await supabase.from("listings").insert(payload);

    setBusy(false);
    if (result.error) {
      setError(
        "Couldn't save the listing. Check that all required fields are filled and try saving again."
      );
      return;
    }

    // Only delete removed storage objects after the database no longer points
    // at them. Keep any URL that was re-added before saving.
    const retainedUrls = new Set<string>(payload.photo_urls || []);
    const removedPaths = photosPendingDeletion
      .filter((url) => !retainedUrls.has(url))
      .map((url) => {
        const marker = "/storage/v1/object/public/property-images/";
        const markerIndex = url.indexOf(marker);
        return markerIndex < 0 ? null : decodeURIComponent(url.slice(markerIndex + marker.length).split("?")[0]);
      })
      .filter((path): path is string => Boolean(path));
    if (removedPaths.length) {
      const { error: removeError } = await supabase.storage.from("property-images").remove(removedPaths);
      // A failed cleanup leaves an unused Storage object, not a broken listing.
      // The listing itself has already been saved successfully.
      if (removeError) console.warn("Some removed property photos could not be deleted:", removeError.message);
    }
    invalidateListings();
    navigate("/admin/properties");
  };

  if (loading) {
    return <div className="h-96 animate-pulse rounded-2xl bg-neutral-200" />;
  }

  return (
    <div>
      <Link
        to="/admin/properties"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-500 transition hover:text-neutral-800"
      >
        <ArrowLeft className="h-4 w-4" />
        All properties
      </Link>
      <h1 className="mt-2 text-2xl font-extrabold text-neutral-900">
        {editing ? "Edit listing" : "New listing"}
      </h1>

      <form onSubmit={submit} className="mt-6 space-y-6">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <h2 className="font-bold text-neutral-900">Basics</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Street address">
              <input required value={form.address} onChange={(e) => set({ address: e.target.value })} className={inputCls} />
            </Field>
            <Field label="City">
              <input required value={form.city} onChange={(e) => set({ city: e.target.value })} className={inputCls} />
            </Field>
            <Field label="State">
              <input required value={form.state} onChange={(e) => set({ state: e.target.value })} className={inputCls} />
            </Field>
            <Field label="ZIP">
              <input required value={form.zip} onChange={(e) => set({ zip: e.target.value })} className={inputCls} />
            </Field>
            <Field label={`Price (${form.status === "for_rent" ? "per month" : "sale"})`}>
              <input required type="number" min={0} value={form.price} onChange={(e) => set({ price: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Listing type">
              <select value={form.status} onChange={(e) => set({ status: e.target.value as ListingStatus })} className={inputCls}>
                <option value="for_sale">For sale</option>
                <option value="for_rent">For rent</option>
                <option value="sold">Sold</option>
              </select>
            </Field>
            <Field label="Property type">
              <select value={form.property_type} onChange={(e) => set({ property_type: e.target.value })} className={inputCls}>
                <option>Single-family</option>
                <option>Condo</option>
                <option>Townhouse</option>
                <option>Apartment</option>
              </select>
            </Field>
            <Field label="Year built">
              <input required type="number" value={form.year_built} onChange={(e) => set({ year_built: e.target.value })} className={inputCls} />
            </Field>
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <h2 className="font-bold text-neutral-900">Details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Bedrooms">
              <input required type="number" min={0} value={form.beds} onChange={(e) => set({ beds: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Bathrooms">
              <input required type="number" min={0} step="0.5" value={form.baths} onChange={(e) => set({ baths: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Square feet">
              <input required type="number" min={0} value={form.sqft} onChange={(e) => set({ sqft: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Lot (acres)">
              <input type="number" min={0} step="0.01" value={form.lot_acres ?? ""} onChange={(e) => set({ lot_acres: e.target.value === "" ? null : Number(e.target.value) })} className={inputCls} />
            </Field>
            <Field label="HOA per month">
              <input type="number" min={0} value={form.hoa_monthly ?? ""} onChange={(e) => set({ hoa_monthly: e.target.value === "" ? null : Number(e.target.value) })} className={inputCls} />
            </Field>
            <Field label="Latitude">
              <input required type="number" step="any" value={form.lat} onChange={(e) => set({ lat: Number(e.target.value) })} className={inputCls} />
            </Field>
            <Field label="Longitude">
              <input required type="number" step="any" value={form.lng} onChange={(e) => set({ lng: Number(e.target.value) })} className={inputCls} />
            </Field>
          </div>
          <div className="mt-4">
            <Field label="Description">
              <textarea required rows={4} value={form.description} onChange={(e) => set({ description: e.target.value })} className={inputCls} />
            </Field>
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <h2 className="font-bold text-neutral-900">Agent contact</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Agent name">
              <input required value={form.agent_name} onChange={(e) => set({ agent_name: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Agent phone">
              <input required value={form.agent_phone} onChange={(e) => set({ agent_phone: e.target.value })} className={inputCls} />
            </Field>
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <h2 className="font-bold text-neutral-900">Photos</h2>
          <p className="mt-1 text-xs text-neutral-500">
            Upload photos from your device (up to 8 MB each), or paste existing image URLs. The first photo is the cover image.
          </p>
          <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-primary-700">
            <UploadCloud className="h-4 w-4" />
            {uploading ? "Uploading photos…" : "Choose photos"}
            <input type="file" accept="image/*" multiple disabled={uploading} className="hidden" onChange={(e) => { void uploadPhotos(e.target.files); e.currentTarget.value = ""; }} />
          </label>
          {Array.isArray(form.photo_urls) && form.photo_urls.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {(form.photo_urls as string[]).map((url, index) => (
                <div key={`${url}-${index}`} className="relative overflow-hidden rounded-xl border border-neutral-200">
                  <img src={url} alt={`Property photo ${index + 1}`} className="h-32 w-full object-cover" />
                  {index === 0 && <span className="absolute bottom-2 left-2 rounded bg-black/70 px-2 py-1 text-xs font-semibold text-white">Cover</span>}
                  <button type="button" onClick={() => { void removePhoto(url); }} aria-label="Remove photo" className="absolute right-2 top-2 rounded-full bg-white p-1.5 text-neutral-800 shadow hover:bg-red-50 hover:text-red-600"><X className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          )}
          <textarea
            rows={3}
            value={(form.photo_urls as string[]).join("\n")}
            onChange={(e) => { const urls = e.target.value.split("\n").map((s) => s.trim()).filter(Boolean); set({ photo_urls: urls, photo_url: urls[0] || "" }); }}
            className={`${inputCls} mt-4`}
            placeholder="Or paste image URLs, one per line…"
          />
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <h2 className="font-bold text-neutral-900">Visibility</h2>
          <div className="mt-3 flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm font-semibold text-neutral-700">
              <input type="checkbox" checked={form.published} onChange={(e) => set({ published: e.target.checked })} className="h-4 w-4 accent-primary-600" />
              Published (visible to visitors)
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold text-neutral-700">
              <input type="checkbox" checked={form.featured} onChange={(e) => set({ featured: e.target.checked })} className="h-4 w-4 accent-primary-600" />
              Featured on homepage
            </label>
          </div>
        </div>

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={busy || uploading}
            className="flex items-center gap-2 rounded-full bg-primary-600 px-8 py-3 text-sm font-bold text-white transition hover:bg-primary-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {busy ? "Saving…" : editing ? "Save changes" : "Publish listing"}
          </button>
          <Link
            to="/admin/properties"
            className="rounded-full border border-neutral-300 px-8 py-3 text-sm font-bold text-neutral-700 transition hover:border-primary-400"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
