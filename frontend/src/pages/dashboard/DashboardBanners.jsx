import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Image as ImageIcon } from "lucide-react";
import api from "../../api/axios";

const EMPTY_FORM = { title: "", subtitle: "", image: "", ctaText: "", ctaLink: "", order: "0", active: true };

export default function DashboardBanners() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get("/banners/admin");
      setBanners(data.banners || []);
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to load banners");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (b) => {
    setEditingId(b._id);
    setForm({
      title: b.title,
      subtitle: b.subtitle || "",
      image: b.image || "",
      ctaText: b.ctaText || "",
      ctaLink: b.ctaLink || "",
      order: String(b.order ?? 0),
      active: b.active,
    });
    setShowForm(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErr("");
    try {
      const payload = { ...form, order: Number(form.order) };
      if (editingId) {
        const { data } = await api.put(`/banners/${editingId}`, payload);
        setBanners((prev) => prev.map((b) => (b._id === editingId ? data.banner : b)));
      } else {
        const { data } = await api.post("/banners", payload);
        setBanners((prev) => [data.banner, ...prev]);
      }
      setShowForm(false);
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (b) => {
    if (!window.confirm(`Delete banner "${b.title}"?`)) return;
    try {
      await api.delete(`/banners/${b._id}`);
      setBanners((prev) => prev.filter((x) => x._id !== b._id));
    } catch (e) {
      setErr(e?.response?.data?.message || "Delete failed");
    }
  };

  const toggleActive = async (b) => {
    try {
      const { data } = await api.put(`/banners/${b._id}`, { active: !b.active });
      setBanners((prev) => prev.map((x) => (x._id === b._id ? data.banner : x)));
    } catch (e) {
      setErr(e?.response?.data?.message || "Update failed");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-stone-900">Home Banners</h1>
        <button
          type="button"
          onClick={openCreate}
          className="flex items-center gap-2 rounded-xl bg-admin px-4 py-2.5 text-sm font-semibold text-white shadow-admin hover:bg-admin-700"
        >
          <Plus size={16} /> Add banner
        </button>
      </div>

      {err ? <div className="text-sm font-semibold text-danger">{err}</div> : null}

      {showForm ? (
        <form
          onSubmit={submit}
          className="grid gap-3 rounded-card border border-border bg-white p-5 shadow-sm sm:grid-cols-2"
        >
          <div className="flex items-center justify-between sm:col-span-2">
            <h2 className="text-base font-bold text-stone-900">{editingId ? "Edit banner" : "New banner"}</h2>
            <button type="button" onClick={() => setShowForm(false)} className="text-stone-400 hover:text-stone-700">
              <X size={18} />
            </button>
          </div>

          <input
            required
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-xl border border-border px-3 py-2.5 text-sm sm:col-span-2"
          />
          <input
            placeholder="Subtitle"
            value={form.subtitle}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            className="rounded-xl border border-border px-3 py-2.5 text-sm sm:col-span-2"
          />
          <input
            placeholder="Image URL"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="rounded-xl border border-border px-3 py-2.5 text-sm sm:col-span-2"
          />
          <input
            placeholder="Button text (e.g. Order Now)"
            value={form.ctaText}
            onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
            className="rounded-xl border border-border px-3 py-2.5 text-sm"
          />
          <input
            placeholder="Button link (e.g. /menu)"
            value={form.ctaLink}
            onChange={(e) => setForm({ ...form, ctaLink: e.target.value })}
            className="rounded-xl border border-border px-3 py-2.5 text-sm"
          />
          <input
            type="number"
            placeholder="Sort order"
            value={form.order}
            onChange={(e) => setForm({ ...form, order: e.target.value })}
            className="rounded-xl border border-border px-3 py-2.5 text-sm"
          />
          <label className="flex items-center gap-2 text-sm font-semibold text-stone-700">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
            />
            Active (visible on homepage)
          </label>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-admin px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save banner"}
            </button>
          </div>
        </form>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        {loading ? (
          <div className="text-sm text-muted">Loading banners...</div>
        ) : !banners.length ? (
          <div className="rounded-card border border-dashed border-border bg-white p-8 text-center text-sm text-muted sm:col-span-2">
            No banners yet.
          </div>
        ) : (
          banners.map((b) => (
            <div key={b._id} className="overflow-hidden rounded-card border border-border bg-white shadow-sm">
              <div className="flex h-32 items-center justify-center bg-canvas">
                {b.image ? (
                  <img src={b.image} alt={b.title} className="h-full w-full object-cover" />
                ) : (
                  <ImageIcon className="text-stone-300" size={28} />
                )}
              </div>
              <div className="p-4">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <h3 className="truncate text-sm font-bold text-stone-900">{b.title}</h3>
                  <button
                    type="button"
                    onClick={() => toggleActive(b)}
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                      b.active ? "bg-emerald-50 text-emerald-700" : "bg-canvas text-stone-500"
                    }`}
                  >
                    {b.active ? "Active" : "Hidden"}
                  </button>
                </div>
                <p className="mb-3 truncate text-xs text-muted">{b.subtitle || "No subtitle"}</p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(b)}
                    className="flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold text-stone-600 hover:bg-canvas"
                  >
                    <Pencil size={13} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(b)}
                    className="flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-danger hover:bg-red-50"
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
