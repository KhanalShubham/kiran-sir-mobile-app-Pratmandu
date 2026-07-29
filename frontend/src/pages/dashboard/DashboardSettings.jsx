import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import api from "../../api/axios";

const EMPTY = {
  siteName: "",
  supportEmail: "",
  supportPhone: "",
  deliveryFee: "",
  freeDeliveryThreshold: "",
  taxPercent: "",
};

export default function DashboardSettings() {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/settings");
        const s = data.settings;
        setForm({
          siteName: s.siteName || "",
          supportEmail: s.supportEmail || "",
          supportPhone: s.supportPhone || "",
          deliveryFee: String(s.deliveryFee ?? 0),
          freeDeliveryThreshold: String(s.freeDeliveryThreshold ?? 0),
          taxPercent: String(s.taxPercent ?? 0),
        });
      } catch (e) {
        setErr(e?.response?.data?.message || "Failed to load settings");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErr("");
    setMsg("");
    try {
      const { data } = await api.put("/settings", {
        siteName: form.siteName,
        supportEmail: form.supportEmail,
        supportPhone: form.supportPhone,
        deliveryFee: Number(form.deliveryFee),
        freeDeliveryThreshold: Number(form.freeDeliveryThreshold),
        taxPercent: Number(form.taxPercent),
      });
      setMsg("Settings saved.");
      const s = data.settings;
      setForm({
        siteName: s.siteName || "",
        supportEmail: s.supportEmail || "",
        supportPhone: s.supportPhone || "",
        deliveryFee: String(s.deliveryFee ?? 0),
        freeDeliveryThreshold: String(s.freeDeliveryThreshold ?? 0),
        taxPercent: String(s.taxPercent ?? 0),
      });
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-sm text-muted">Loading settings...</div>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-stone-900">Site Settings</h1>
      <p className="text-sm text-muted">
        These values control live behavior across the storefront — delivery fee and free-delivery
        threshold apply to every checkout immediately.
      </p>

      {err ? <div className="text-sm font-semibold text-danger">{err}</div> : null}
      {msg ? <div className="text-sm font-semibold text-success">{msg}</div> : null}

      <form
        onSubmit={submit}
        className="grid gap-4 rounded-card border border-border bg-white p-5 shadow-sm sm:grid-cols-2"
      >
        <label>
          <span className="mb-1 block text-xs font-bold uppercase text-muted">Site name</span>
          <input
            value={form.siteName}
            onChange={(e) => setForm((p) => ({ ...p, siteName: e.target.value }))}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-admin"
          />
        </label>

        <label>
          <span className="mb-1 block text-xs font-bold uppercase text-muted">Support email</span>
          <input
            type="email"
            value={form.supportEmail}
            onChange={(e) => setForm((p) => ({ ...p, supportEmail: e.target.value }))}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-admin"
          />
        </label>

        <label>
          <span className="mb-1 block text-xs font-bold uppercase text-muted">Support phone</span>
          <input
            value={form.supportPhone}
            onChange={(e) => setForm((p) => ({ ...p, supportPhone: e.target.value }))}
            placeholder="98xxxxxxxx"
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-admin"
          />
        </label>

        <label>
          <span className="mb-1 block text-xs font-bold uppercase text-muted">Delivery fee (Rs.)</span>
          <input
            type="number"
            min="0"
            value={form.deliveryFee}
            onChange={(e) => setForm((p) => ({ ...p, deliveryFee: e.target.value }))}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-admin"
          />
        </label>

        <label>
          <span className="mb-1 block text-xs font-bold uppercase text-muted">
            Free delivery above (Rs.) — 0 disables
          </span>
          <input
            type="number"
            min="0"
            value={form.freeDeliveryThreshold}
            onChange={(e) => setForm((p) => ({ ...p, freeDeliveryThreshold: e.target.value }))}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-admin"
          />
        </label>

        <label>
          <span className="mb-1 block text-xs font-bold uppercase text-muted">Tax / service charge (%)</span>
          <input
            type="number"
            min="0"
            max="100"
            value={form.taxPercent}
            onChange={(e) => setForm((p) => ({ ...p, taxPercent: e.target.value }))}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-admin"
          />
        </label>

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-admin px-5 py-2.5 text-sm font-semibold text-white shadow-admin transition hover:bg-admin-700 disabled:opacity-60"
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
