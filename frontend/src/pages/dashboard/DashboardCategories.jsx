import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import api from "../../api/axios";

export default function DashboardCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get("/categories");
      setCategories(data.categories || []);
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setErr("");
    try {
      if (editingId) {
        const { data } = await api.put(`/categories/${editingId}`, { name });
        setCategories((prev) => prev.map((c) => (c._id === editingId ? data.category : c)));
      } else {
        const { data } = await api.post("/categories", { name });
        setCategories((prev) => [...prev, data.category].sort((a, b) => a.name.localeCompare(b.name)));
      }
      resetForm();
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const edit = (c) => {
    setEditingId(c._id);
    setName(c.name);
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    try {
      await api.delete(`/categories/${c._id}`);
      setCategories((prev) => prev.filter((x) => x._id !== c._id));
    } catch (e) {
      setErr(e?.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-stone-900">Categories</h1>

      {err ? <div className="text-sm font-semibold text-danger">{err}</div> : null}

      <form
        onSubmit={submit}
        className="flex flex-wrap items-end gap-3 rounded-card border border-border bg-white p-4 shadow-sm"
      >
        <label className="flex-1 min-w-[200px]">
          <span className="mb-1 block text-xs font-bold uppercase text-muted">
            {editingId ? "Edit category name" : "New category name"}
          </span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Momo, Chowmein, Drinks"
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-admin"
          />
        </label>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-1.5 rounded-lg bg-admin px-4 py-2 text-sm font-semibold text-white transition hover:bg-admin-700 disabled:opacity-50"
        >
          {editingId ? <Pencil size={14} /> : <Plus size={14} />}
          {editingId ? "Save" : "Add"}
        </button>

        {editingId ? (
          <button
            type="button"
            onClick={resetForm}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-stone-600 transition hover:bg-canvas"
          >
            <X size={14} /> Cancel
          </button>
        ) : null}
      </form>

      <div className="rounded-card border border-border bg-white shadow-sm">
        {loading ? (
          <div className="p-5 text-sm text-muted">Loading categories...</div>
        ) : !categories.length ? (
          <div className="p-5 text-sm text-muted">No categories yet.</div>
        ) : (
          <div className="divide-y divide-border">
            {categories.map((c) => (
              <div key={c._id} className="flex items-center justify-between px-4 py-3">
                <span className="text-sm font-semibold text-stone-800">{c.name}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => edit(c)}
                    className="rounded-lg border border-border p-2 text-stone-600 transition hover:bg-canvas"
                    aria-label="Edit"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(c)}
                    className="rounded-lg border border-red-200 p-2 text-danger transition hover:bg-red-50"
                    aria-label="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
