import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ClipboardList, CheckCircle2 } from "lucide-react";
import api from "../api/axios";

function fmtRs(n) {
  return `Rs. ${Math.round(Number(n || 0))}`;
}

const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700",
  paid: "bg-sky-50 text-sky-700",
  preparing: "bg-brand-50 text-brand",
  delivered: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-danger",
};

export default function MyOrders() {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/orders/mine");
        setOrders(data?.orders || []);
      } catch (e) {
        setErr(e?.response?.data?.message || "Failed to load orders");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="page bg-canvas">
      <main className="container pagepad">
        <h2 className="mb-6 text-2xl font-extrabold text-stone-900 sm:text-3xl">My Orders</h2>

        {location.state?.justOrdered ? (
          <div className="mb-5 flex items-center gap-3 rounded-card border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
            <CheckCircle2 size={18} />
            Order placed successfully! Track its status below.
          </div>
        ) : null}

        {err ? <div className="authError mb-4">{err}</div> : null}

        {loading ? (
          <div className="muted">Loading...</div>
        ) : !orders.length ? (
          <div className="flex flex-col items-center gap-4 rounded-card border border-dashed border-border bg-white px-6 py-16 text-center">
            <div className="grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-brand">
              <ClipboardList size={26} />
            </div>
            <div>
              <p className="font-semibold text-stone-900">No orders yet</p>
              <p className="mt-1 text-sm text-muted">Your placed orders will show up here.</p>
            </div>
            <Link
              to="/menu"
              className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-brand transition hover:bg-brand-600"
            >
              Browse menu
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((o) => (
              <div key={o._id} className="rounded-card border border-border bg-white p-5 shadow-sm">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-stone-900">Order #{o._id.slice(-6).toUpperCase()}</p>
                    <p className="text-xs font-medium text-muted">
                      {new Date(o.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${
                      STATUS_STYLES[o.status] || "bg-canvas text-stone-700"
                    }`}
                  >
                    {o.status}
                  </span>
                </div>

                <div className="divide-y divide-border">
                  {(o.items || []).map((it, idx) => (
                    <div key={idx} className="flex items-center justify-between py-2 text-sm">
                      <span className="font-medium text-stone-700">
                        {it.menuItemId?.name || "Item"} × {it.qty}
                      </span>
                      <span className="font-semibold text-stone-900">
                        {fmtRs((it.priceSnapshot ?? it.menuItemId?.price ?? 0) * it.qty)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 space-y-1 border-t border-border pt-3">
                  {o.discount > 0 ? (
                    <div className="flex justify-between text-sm font-semibold text-emerald-700">
                      <span>Discount ({o.couponCode})</span>
                      <span>- {fmtRs(o.discount)}</span>
                    </div>
                  ) : null}
                  {o.deliveryFee > 0 ? (
                    <div className="flex justify-between text-sm text-muted">
                      <span>Delivery fee</span>
                      <span>{fmtRs(o.deliveryFee)}</span>
                    </div>
                  ) : null}
                  {o.taxAmount > 0 ? (
                    <div className="flex justify-between text-sm text-muted">
                      <span>Tax</span>
                      <span>{fmtRs(o.taxAmount)}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between text-base font-extrabold text-stone-900">
                    <span>Total</span>
                    <span>{fmtRs(o.total)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
