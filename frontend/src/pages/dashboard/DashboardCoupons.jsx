import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import api from "../../api/axios";

const EMPTY_FORM = { code: "", type: "percent", value: "", minOrder: "", expiresAt: "", active: true };

export default function DashboardCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get("/coupons");
      setCoupons(data.coupons || []);
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to load coupons");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.code.trim() || !form.value) return;

    const payload = {
      code: form.code,
      type: form.type,
      value: Number(form.value),
      minOrder: form.minOrder ? Number(form.minOrder) : 0,
      expiresAt: form.expiresAt || null,
      active: form.active,
    };

    setSaving(true);
    setErr("");
    try {
      if (editingId) {
        const { data } = await api.put(`/coupons/${editingId}`, payload);
        setCoupons((prev) => prev.map((c) => (c._id === editingId ? data.coupon : c)));
      } else {
        const { data } = await api.post("/coupons", payload);
        setCoupons((prev) => [data.coupon, ...prev]);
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
    setForm({
      code: c.code,
      type: c.type,
      value: String(c.value),
      minOrder: String(c.minOrder || 0),
      expiresAt: c.expiresAt ? c.expiresAt.slice(0, 10) : "",
      active: c.active,
    });
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete coupon "${c.code}"?`)) return;
    try {
      await api.delete(`/coupons/${c._id}`);
      setCoupons((prev) => prev.filter((x) => x._id !== c._id));
    } catch (e) {
      setErr(e?.response?.data?.message || "Delete failed");
    }
  };

  const toggleActive = async (c) => {
    try {
      const { data } = await api.put(`/coupons/${c._id}`, { active: !c.active });
      setCoupons((prev) => prev.map((x) => (x._id === c._id ? data.coupon : x)));
    } catch (e) {
      setErr(e?.response?.data?.message || "Update failed");
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-stone-900">Coupons</h1>

      {err ? <div className="text-sm font-semibold text-danger">{err}</div> : null}

      <form
        onSubmit={submit}
        className="grid grid-cols-2 gap-3 rounded-card border border-border bg-white p-4 shadow-sm sm:grid-cols-3 lg:grid-cols-6"
      >
        <label className="col-span-2 sm:col-span-1">
          <span className="mb-1 block text-xs font-bold uppercase text-muted">Code</span>
          <input
            value={form.code}
            onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
            placeholder="WELCOME10"
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-admin"
          />
        </label>

        <label>
          <span className="mb-1 block text-xs font-bold uppercase text-muted">Type</span>
          <select
            value={form.type}
            onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-admin"
          >
            <option value="percent">Percent %</option>
            <option value="flat">Flat Rs.</option>
          </select>
        </label>

        <label>
          <span className="mb-1 block text-xs font-bold uppercase text-muted">Value</span>
          <input
            type="number"
            value={form.value}
            onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))}
            placeholder={form.type === "percent" ? "10" : "100"}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-admin"
          />
        </label>

        <label>
          <span className="mb-1 block text-xs font-bold uppercase text-muted">Min order</span>
          <input
            type="number"
            value={form.minOrder}
            onChange={(e) => setForm((p) => ({ ...p, minOrder: e.target.value }))}
            placeholder="0"
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-admin"
          />
        </label>

        <label>
          <span className="mb-1 block text-xs font-bold uppercase text-muted">Expires</span>
          <input
            type="date"
            value={form.expiresAt}
            onChange={(e) => setForm((p) => ({ ...p, expiresAt: e.target.value }))}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-admin"
          />
        </label>

        <div className="col-span-2 flex items-end gap-2 sm:col-span-3 lg:col-span-1">
          <button
            type="submit"
            disabled={saving}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-admin px-4 py-2 text-sm font-semibold text-white transition hover:bg-admin-700 disabled:opacity-50"
          >
            {editingId ? <Pencil size={14} /> : <Plus size={14} />}
            {editingId ? "Save" : "Add"}
          </button>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-border p-2 text-stone-600 transition hover:bg-canvas"
              aria-label="Cancel"
            >
              <X size={14} />
            </button>
          ) : null}
        </div>
      </form>

      <div className="rounded-card border border-border bg-white shadow-sm">
        {loading ? (
          <div className="p-5 text-sm text-muted">Loading coupons...</div>
        ) : !coupons.length ? (
          <div className="p-5 text-sm text-muted">No coupons yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-bold uppercase text-muted">
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Discount</th>
                  <th className="px-4 py-3">Min order</th>
                  <th className="px-4 py-3">Expires</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((c) => (
                  <tr key={c._id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 font-mono font-bold text-stone-800">{c.code}</td>
                    <td className="px-4 py-3 text-stone-700">
                      {c.type === "percent" ? `${c.value}%` : `Rs. ${c.value}`}
                    </td>
                    <td className="px-4 py-3 text-muted">Rs. {c.minOrder || 0}</td>
                    <td className="px-4 py-3 text-muted">
                      {c.expiresAt ? new Date(c.expiresAt).toLocaleDateString() : "Never"}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleActive(c)}
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                          c.active ? "bg-emerald-50 text-emerald-700" : "bg-canvas text-stone-500"
                        }`}
                      >
                        {c.active ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-4 py-3">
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
