import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardList, Tag, X } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import useSettings from "../hooks/useSettings.js";
import api from "../api/axios.js";

export default function Checkout() {
  const navigate = useNavigate();
  const { items, total, clearCart, toCheckoutPayload } = useCart();
  const { user } = useAuth() || {};
  const { settings } = useSettings();

  const [form, setForm] = useState({
    fullname: user?.fullname || "",
    phone: "",
    address: "",
    note: "",
  });

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState(null);
  const [couponErr, setCouponErr] = useState("");
  const [applying, setApplying] = useState(false);

  const discount = coupon?.discount || 0;
  const afterDiscount = Math.max(0, total - discount);
  const deliveryFee =
    items.length && settings.freeDeliveryThreshold && afterDiscount >= settings.freeDeliveryThreshold
      ? 0
      : items.length
        ? settings.deliveryFee
        : 0;
  const taxAmount = settings.taxPercent ? Math.round((afterDiscount * settings.taxPercent) / 100) : 0;
  const grandTotal = afterDiscount + deliveryFee + taxAmount;

  const applyCoupon = async () => {
    if (!couponInput.trim()) return;
    setApplying(true);
    setCouponErr("");
    try {
      const { data } = await api.post("/coupons/validate", {
        code: couponInput.trim(),
        subtotal: total,
      });
      setCoupon(data);
    } catch (e) {
      setCoupon(null);
      setCouponErr(e?.response?.data?.message || "Invalid coupon");
    } finally {
      setApplying(false);
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
    setCouponInput("");
    setCouponErr("");
  };

  if (!items.length) {
    return (
      <div className="page">
        <main className="container pagepad">
          <h2 className="mb-6 text-2xl font-extrabold text-stone-900">Checkout</h2>
          <div className="flex flex-col items-center gap-4 rounded-card border border-dashed border-border bg-white px-6 py-16 text-center">
            <div className="grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-brand">
              <ClipboardList size={26} />
            </div>
            <div>
              <p className="font-semibold text-stone-900">Your cart is empty</p>
              <p className="mt-1 text-sm text-muted">Add items from the menu before checking out.</p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/menu")}
              className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-brand transition hover:bg-brand-600"
            >
              Browse menu
            </button>
          </div>
        </main>
      </div>
    );
  }

  const placeOrder = async (e) => {
    e.preventDefault();
    setErr("");

    if (!form.fullname.trim() || !form.phone.trim() || !form.address.trim()) {
      setErr("Please fill fullname, phone and address.");
      return;
    }

    setLoading(true);
    try {
      const payload = { ...toCheckoutPayload(), couponCode: coupon?.code || undefined };
      const res = await api.post("/orders/checkout", payload);
      clearCart();
      navigate("/orders", { state: { justOrdered: true, order: res.data?.order } });
    } catch (ex) {
      const msg = ex?.response?.data?.message || ex?.message || "Order failed. Please try again.";
      setErr(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <main className="container pagepad">
        <h2 className="mb-6 text-2xl font-extrabold text-stone-900">Checkout</h2>

        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <form
            onSubmit={placeOrder}
            className="rounded-card border border-border bg-white p-5 shadow-sm"
          >
            <div className="mb-4 text-base font-bold text-stone-900">Delivery details</div>

            {err ? <div className="authError">{err}</div> : null}

            <div className="space-y-4">
              <label className="field">
                <span className="field__label">Full name</span>
                <input
                  value={form.fullname}
                  onChange={(e) => setForm((p) => ({ ...p, fullname: e.target.value }))}
                  className="field__input"
                  placeholder="Your name"
                />
              </label>

              <label className="field">
                <span className="field__label">Phone</span>
                <input
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  className="field__input"
                  placeholder="98xxxxxxxx"
                />
              </label>

              <label className="field">
                <span className="field__label">Address</span>
                <input
                  value={form.address}
                  onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                  className="field__input"
                  placeholder="Area, street, landmark"
                />
              </label>

              <label className="field">
                <span className="field__label">Note (optional)</span>
                <textarea
                  value={form.note}
                  onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
                  className="field__input resize-none"
                  rows="3"
                  placeholder="Any instructions..."
                />
              </label>
            </div>

            <button
              disabled={loading}
              className="btn btn--primary btn--full mt-5"
              type="submit"
            >
              {loading ? "Placing order..." : "Place order"}
            </button>
          </form>

          <aside className="h-fit rounded-card border border-border bg-white p-5 shadow-sm">
            <div className="mb-4 text-base font-bold text-stone-900">Order summary</div>

            <div className="mb-4">
              {coupon ? (
                <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
                  <span className="flex items-center gap-1.5">
                    <Tag size={14} /> {coupon.code} applied
                  </span>
                  <button type="button" onClick={removeCoupon} aria-label="Remove coupon">
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon code"
                    className="field__input flex-1"
                  />
                  <button
                    type="button"
                    onClick={applyCoupon}
                    disabled={applying}
                    className="rounded-xl border-2 border-brand/60 px-4 text-sm font-bold text-brand transition hover:bg-brand-50 disabled:opacity-50"
                  >
                    {applying ? "..." : "Apply"}
                  </button>
                </div>
              )}
              {couponErr ? <p className="mt-1.5 text-xs font-semibold text-danger">{couponErr}</p> : null}
            </div>

            <div className="space-y-2.5 text-sm font-medium text-stone-700">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>Rs. {total}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery fee</span>
                <span>Rs. {deliveryFee}</span>
              </div>
              {discount > 0 ? (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span>- Rs. {discount}</span>
                </div>
              ) : null}
              {taxAmount > 0 ? (
                <div className="flex justify-between">
                  <span>Tax ({settings.taxPercent}%)</span>
                  <span>Rs. {taxAmount}</span>
                </div>
              ) : null}

              <div className="my-2 border-t border-border" />

              <div className="flex justify-between text-base font-extrabold text-stone-900">
                <span>Total</span>
                <span>Rs. {grandTotal}</span>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}