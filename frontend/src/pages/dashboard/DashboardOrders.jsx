import { useEffect, useState } from "react";
import api from "../../api/axios";

function fmtRs(n) {
  return `Rs. ${Math.round(Number(n || 0)).toLocaleString()}`;
}

const STATUSES = ["pending", "paid", "preparing", "delivered", "cancelled"];

const STATUS_STYLE = {
  pending: "bg-amber-50 text-amber-700",
  paid: "bg-blue-50 text-blue-700",
  preparing: "bg-admin-50 text-admin",
  delivered: "bg-green-50 text-success",
  cancelled: "bg-red-50 text-danger",
};

export default function DashboardOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [filter, setFilter] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const load = async (status) => {
    setLoading(true);
    setErr("");
    try {
      const { data } = await api.get("/orders", { params: status ? { status } : {} });
      setOrders(data.orders || []);
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(filter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const handleStatusChange = async (id, status) => {
    setUpdatingId(id);
    try {
      const { data } = await api.patch(`/orders/${id}/status`, { status });
      setOrders((prev) => prev.map((o) => (o._id === id ? data.order : o)));
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to update order");
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-stone-900">Orders</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border border-border bg-white px-3 py-2 text-sm font-semibold text-stone-700"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s[0].toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {err ? <div className="text-sm font-semibold text-danger">{err}</div> : null}

      <div className="rounded-card border border-border bg-white shadow-sm">
        {loading ? (
          <div className="p-5 text-sm text-muted">Loading orders...</div>
        ) : !orders.length ? (
          <div className="p-5 text-sm text-muted">No orders found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-bold uppercase text-muted">
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Coupon</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 font-semibold text-stone-800">
                      <div>{o.userId?.fullname || "Unknown"}</div>
                      <div className="text-xs text-muted">{o.userId?.email}</div>
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {o.items.map((it) => it.menuItemId?.name || "Item").join(", ")}
                    </td>
                    <td className="px-4 py-3 font-bold text-stone-900">{fmtRs(o.total)}</td>
                    <td className="px-4 py-3 text-muted">
                      {o.couponCode ? (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                          {o.couponCode} (-{fmtRs(o.discount)})
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={o.status}
                        disabled={updatingId === o._id}
                        onChange={(e) => handleStatusChange(o._id, e.target.value)}
                        className={`rounded-lg border-0 px-2.5 py-1.5 text-xs font-bold capitalize outline-none ${
                          STATUS_STYLE[o.status] || "bg-canvas text-stone-700"
                        }`}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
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
