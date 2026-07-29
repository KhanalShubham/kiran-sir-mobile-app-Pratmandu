import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import api from "../../api/axios";

function fmtRs(n) {
  return `Rs. ${Math.round(Number(n || 0)).toLocaleString()}`;
}

const emptyForm = { name: "", category: "", price: "", image: "", restaurantId: "", isAvailable: true };

export default function DashboardMenu() {
  const [items, setItems] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    setErr("");
    try {
      const [menuRes, restaurantRes, categoryRes] = await Promise.all([
        api.get("/menu"),
        api.get("/restaurants"),
        api.get("/categories"),
      ]);
      setItems(menuRes.data.menuItems || []);
      setRestaurants(restaurantRes.data.restaurants || []);
      setCategories(categoryRes.data.categories || []);
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to load menu items");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm, restaurantId: restaurants[0]?._id || "" });
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      name: item.name,
      category: item.category,
      price: item.price,
      image: item.image || "",
      restaurantId: item.restaurantId,
      isAvailable: item.isAvailable,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErr("");
    try {
      const payload = { ...form, price: Number(form.price) };
      if (editingId) {
        const { data } = await api.put(`/menu/${editingId}`, payload);
        setItems((prev) => prev.map((i) => (i._id === editingId ? data.menuItem : i)));
      } else {
        const { data } = await api.post("/menu", payload);
        setItems((prev) => [data.menuItem, ...prev]);
      }
      setShowForm(false);
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this menu item?")) return;
    try {
      await api.delete(`/menu/${id}`);
      setItems((prev) => prev.filter((i) => i._id !== id));
    } catch (e) {
      setErr(e?.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-stone-900">Menu Items</h1>
        <button
          type="button"
          onClick={openCreate}
          className="flex items-center gap-2 rounded-xl bg-admin px-4 py-2.5 text-sm font-semibold text-white shadow-admin hover:bg-admin-700"
        >
          <Plus size={16} /> Add item
        </button>
      </div>

      {err ? <div className="text-sm font-semibold text-danger">{err}</div> : null}

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="grid gap-3 rounded-card border border-border bg-white p-5 shadow-sm sm:grid-cols-2"
        >
          <div className="flex items-center justify-between sm:col-span-2">
            <h2 className="text-base font-bold text-stone-900">
              {editingId ? "Edit item" : "New item"}
            </h2>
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
          <select
            required
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-xl border border-border px-3 py-2.5 text-sm"
          >
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c._id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            required
            type="number"
            min="0"
            placeholder="Price (Rs.)"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="rounded-xl border border-border px-3 py-2.5 text-sm"
          />
          <select
            required
            value={form.restaurantId}
            onChange={(e) => setForm({ ...form, restaurantId: e.target.value })}
            className="rounded-xl border border-border px-3 py-2.5 text-sm"
          >
            <option value="">Select restaurant</option>
            {restaurants.map((r) => (
              <option key={r._id} value={r._id}>
                {r.name}
              </option>
            ))}
          </select>
          <input
            placeholder="Image URL"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="rounded-xl border border-border px-3 py-2.5 text-sm sm:col-span-2"
          />
          <label className="flex items-center gap-2 text-sm font-semibold text-stone-700">
            <input
              type="checkbox"
              checked={form.isAvailable}
              onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
            />
            Available
          </label>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-admin px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save item"}
            </button>
          </div>
        </form>
      ) : null}

      <div className="rounded-card border border-border bg-white shadow-sm">
        {loading ? (
          <div className="p-5 text-sm text-muted">Loading menu items...</div>
        ) : !items.length ? (
          <div className="p-5 text-sm text-muted">No menu items yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-bold uppercase text-muted">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Available</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 font-semibold text-stone-800">{item.name}</td>
                    <td className="px-4 py-3 text-muted">{item.category}</td>
                    <td className="px-4 py-3 font-bold text-stone-900">{fmtRs(item.price)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                          item.isAvailable ? "bg-green-50 text-success" : "bg-red-50 text-danger"
                        }`}
                      >
                        {item.isAvailable ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="grid h-8 w-8 place-items-center rounded-lg text-stone-500 hover:bg-canvas hover:text-stone-800"
                          aria-label="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item._id)}
                          className="grid h-8 w-8 place-items-center rounded-lg text-danger hover:bg-red-50"
                          aria-label="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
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
