import { useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import api from "../../api/axios";

const emptyForm = { name: "", location: "", rating: "4.2", coverImage: "" };

export default function DashboardRestaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const { data } = await api.get("/restaurants");
      setRestaurants(data.restaurants || []);
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to load restaurants");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErr("");
    try {
      const { data } = await api.post("/restaurants", form);
      setRestaurants((prev) => [data.restaurant, ...prev]);
      setForm(emptyForm);
      setShowForm(false);
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this restaurant?")) return;
    try {
      await api.delete(`/restaurants/${id}`);
      setRestaurants((prev) => prev.filter((r) => r._id !== id));
    } catch (e) {
      setErr(e?.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-stone-900">Restaurants</h1>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 rounded-xl bg-admin px-4 py-2.5 text-sm font-semibold text-white shadow-admin hover:bg-admin-700"
        >
          <Plus size={16} /> Add restaurant
        </button>
      </div>

      {err ? <div className="text-sm font-semibold text-danger">{err}</div> : null}

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="grid gap-3 rounded-card border border-border bg-white p-5 shadow-sm sm:grid-cols-2"
        >
          <div className="flex items-center justify-between sm:col-span-2">
            <h2 className="text-base font-bold text-stone-900">New restaurant</h2>
            <button type="button" onClick={() => setShowForm(false)} className="text-stone-400 hover:text-stone-700">
              <X size={18} />
            </button>
          </div>
          <input
            required
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-xl border border-border px-3 py-2.5 text-sm"
          />
          <input
            required
            placeholder="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="rounded-xl border border-border px-3 py-2.5 text-sm"
          />
          <input
            type="number"
            step="0.1"
            min="0"
            max="5"
            placeholder="Rating"
            value={form.rating}
            onChange={(e) => setForm({ ...form, rating: e.target.value })}
            className="rounded-xl border border-border px-3 py-2.5 text-sm"
          />
          <input
            placeholder="Cover image URL"
            value={form.coverImage}
            onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
            className="rounded-xl border border-border px-3 py-2.5 text-sm"
          />
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-admin px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save restaurant"}
            </button>
          </div>
        </form>
      ) : null}

      <div className="rounded-card border border-border bg-white shadow-sm">
        {loading ? (
          <div className="p-5 text-sm text-muted">Loading restaurants...</div>
        ) : !restaurants.length ? (
          <div className="p-5 text-sm text-muted">No restaurants yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-bold uppercase text-muted">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {restaurants.map((r) => (
                  <tr key={r._id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 font-semibold text-stone-800">{r.name}</td>
                    <td className="px-4 py-3 text-muted">{r.location}</td>
                    <td className="px-4 py-3">{r.rating}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleDelete(r._id)}
                        className="grid h-8 w-8 place-items-center rounded-lg text-danger hover:bg-red-50"
                        aria-label="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
