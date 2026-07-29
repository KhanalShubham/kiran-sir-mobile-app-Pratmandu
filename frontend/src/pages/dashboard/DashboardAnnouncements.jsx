import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Megaphone } from "lucide-react";
import api from "../../api/axios";

const TYPE_STYLE = {
  info: "bg-sky-50 text-sky-700",
  warning: "bg-amber-50 text-amber-700",
  success: "bg-emerald-50 text-emerald-700",
};

export default function DashboardAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [type, setType] = useState("info");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get("/announcements/admin");
      setAnnouncements(data.announcements || []);
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to load announcements");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setMessage("");
    setType("info");
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSaving(true);
    setErr("");
    try {
      if (editingId) {
        const { data } = await api.put(`/announcements/${editingId}`, { message, type });
        setAnnouncements((prev) => prev.map((a) => (a._id === editingId ? data.announcement : a)));
      } else {
        const { data } = await api.post("/announcements", { message, type });
        setAnnouncements((prev) => [data.announcement, ...prev]);
      }
      resetForm();
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const edit = (a) => {
    setEditingId(a._id);
    setMessage(a.message);
    setType(a.type);
  };

  const remove = async (a) => {
    if (!window.confirm("Delete this announcement?")) return;
    try {
      await api.delete(`/announcements/${a._id}`);
      setAnnouncements((prev) => prev.filter((x) => x._id !== a._id));
    } catch (e) {
      setErr(e?.response?.data?.message || "Delete failed");
    }
  };

  const toggleActive = async (a) => {
    try {
      const { data } = await api.put(`/announcements/${a._id}`, { active: !a.active });
      setAnnouncements((prev) => prev.map((x) => (x._id === a._id ? data.announcement : x)));
    } catch (e) {
      setErr(e?.response?.data?.message || "Update failed");
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="flex items-center gap-2 text-2xl font-extrabold text-stone-900">
        <Megaphone size={22} /> Announcements
      </h1>
      <p className="text-sm text-muted">
        Active announcements show as a site-wide banner for every visitor immediately.
      </p>

      {err ? <div className="text-sm font-semibold text-danger">{err}</div> : null}

      <form
        onSubmit={submit}
        className="flex flex-wrap items-end gap-3 rounded-card border border-border bg-white p-4 shadow-sm"
      >
        <label className="min-w-[240px] flex-1">
          <span className="mb-1 block text-xs font-bold uppercase text-muted">
            {editingId ? "Edit message" : "New message"}
          </span>
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="e.g. Free delivery this weekend on all orders above Rs. 500!"
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-admin"
          />
        </label>

        <label>
          <span className="mb-1 block text-xs font-bold uppercase text-muted">Type</span>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-admin"
          >
            <option value="info">Info</option>
            <option value="warning">Warning</option>
            <option value="success">Success</option>
          </select>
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
          <div className="p-5 text-sm text-muted">Loading announcements...</div>
        ) : !announcements.length ? (
          <div className="p-5 text-sm text-muted">No announcements yet.</div>
        ) : (
          <div className="divide-y divide-border">
            {announcements.map((a) => (
              <div key={a._id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${TYPE_STYLE[a.type]}`}>
                    {a.type}
                  </span>
                  <span className="truncate text-sm font-medium text-stone-800">{a.message}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleActive(a)}
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                      a.active ? "bg-emerald-50 text-emerald-700" : "bg-canvas text-stone-500"
                    }`}
                  >
                    {a.active ? "Live" : "Off"}
                  </button>
                  <button
                    type="button"
                    onClick={() => edit(a)}
                    className="rounded-lg border border-border p-2 text-stone-600 transition hover:bg-canvas"
                    aria-label="Edit"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(a)}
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
