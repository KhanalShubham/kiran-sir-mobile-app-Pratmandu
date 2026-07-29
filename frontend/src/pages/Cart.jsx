import { useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import useSettings from "../hooks/useSettings";

function fmtRs(n) {
  return `Rs. ${Math.round(Number(n || 0))}`;
}

export default function Cart() {
  const nav = useNavigate();
  const { items, updateQty, removeFromCart, clearCart, total } = useCart();
  const { user } = useAuth() || {};
  const { settings } = useSettings();

  const [err, setErr] = useState("");

  const deliveryFee = useMemo(() => {
    if (!items.length) return 0;
    if (settings.freeDeliveryThreshold && total >= settings.freeDeliveryThreshold) return 0;
    return settings.deliveryFee;
  }, [items.length, total, settings]);
  const grandTotal = total + deliveryFee;

  const goToCheckout = () => {
    setErr("");
    if (!items.length) {
      setErr("Cart is empty.");
      return;
    }
    if (!user) {
      nav("/login", { state: { from: "/checkout" } });
      return;
    }
    nav("/checkout");
  };

  return (
    <div className="page bg-canvas">
      <main className="container pagepad">
        <h2 className="mb-6 text-2xl font-extrabold text-stone-900 sm:text-3xl">Cart</h2>

        <div className="grid gap-5 lg:grid-cols-[1fr_360px] lg:items-start">
          <div className="rounded-card border border-border bg-white p-3 shadow-sm sm:p-5">
            {!items.length ? (
              <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
                <div className="grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-brand">
                  <ShoppingBag size={26} />
                </div>
                <div>
                  <p className="font-semibold text-stone-900">Your cart is empty</p>
                  <p className="mt-1 text-sm text-muted">Add items from the menu to place an order.</p>
                </div>
                <Link
                  to="/menu"
                  className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-brand transition hover:bg-brand-600"
                >
                  Go to menu
                </Link>
              </div>
            ) : (
              <>
                <AnimatePresence initial={false}>
                  {items.map((it) => {
                    const id = it._id || it.id;
                    const img = it.image || it.img || it.photo || "";
                    const name = it.name || it.title || "Item";
                    const price = Number(it.price || 0);
                    const qty = Number(it.qty || 1);

                    return (
                      <Motion.div
                        key={id}
                        layout
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -16 }}
                        transition={{ duration: 0.18 }}
                        className="flex flex-col gap-3 border-b border-border py-4 first:pt-1 last:border-0 sm:flex-row sm:items-center sm:gap-4"
                      >
                        <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-canvas sm:h-20 sm:w-28">
                          {img ? (
                            <img src={img} alt={name} className="h-full w-full object-cover" />
                          ) : null}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-base font-bold text-stone-900">{name}</p>
                          <p className="mt-0.5 text-sm font-medium text-muted">{fmtRs(price)} each</p>

                          <div className="mt-2.5 flex items-center gap-1 rounded-lg border border-border bg-white p-1 w-fit">
                            <button
                              type="button"
                              onClick={() => (qty <= 1 ? removeFromCart(id) : updateQty(id, qty - 1))}
                              className="grid h-7 w-7 place-items-center rounded-md text-stone-600 transition hover:bg-canvas"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="w-6 text-center text-sm font-bold text-stone-900">{qty}</span>
                            <button
                              type="button"
                              onClick={() => updateQty(id, qty + 1)}
                              className="grid h-7 w-7 place-items-center rounded-md text-stone-600 transition hover:bg-canvas"
                              aria-label="Increase quantity"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-2">
                          <span className="text-base font-extrabold text-stone-900">
                            {fmtRs(price * qty)}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFromCart(id)}
                            className="flex items-center gap-1 text-sm font-semibold text-danger transition hover:text-red-700"
                          >
                            <Trash2 size={14} /> Remove
                          </button>
                        </div>
                      </Motion.div>
                    );
                  })}
                </AnimatePresence>

                <div className="mt-4 flex flex-col gap-3 pt-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => nav("/menu")}
                    className="flex-1 rounded-xl border-2 border-brand/60 px-4 py-2.5 text-sm font-bold text-brand transition hover:bg-brand-50"
                  >
                    Add more items
                  </button>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="flex-1 rounded-xl bg-canvas px-4 py-2.5 text-sm font-bold text-stone-700 transition hover:bg-border/60"
                  >
                    Clear cart
                  </button>
                </div>
              </>
            )}
          </div>

          <aside className="rounded-card border border-border bg-white p-5 shadow-sm">
            <div className="mb-4 text-lg font-extrabold text-stone-900">Order summary</div>

            <div className="space-y-2.5 text-sm font-medium text-stone-700">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{fmtRs(total)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery fee</span>
                <span>{fmtRs(deliveryFee)}</span>
              </div>
              <div className="my-2 border-t border-border" />
              <div className="flex justify-between text-base font-extrabold text-stone-900">
                <span>Total</span>
                <span>{fmtRs(grandTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={goToCheckout}
              disabled={!items.length}
              className="btn btn--primary btn--full mt-5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Proceed to checkout
            </button>

            {err ? <div className="mt-3 text-sm font-semibold text-danger">{err}</div> : null}
          </aside>
        </div>
      </main>
    </div>
  );
}
