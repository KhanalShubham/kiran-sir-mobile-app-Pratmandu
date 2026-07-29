import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Minus, Plus, Search, Star, MessageSquare } from "lucide-react";

import api from "../api/axios";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

function fmtRs(n) {
  return `Rs. ${Number(n || 0)}`;
}

function StarPicker({ value, onChange }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className="text-brand"
          aria-label={`${n} star`}
        >
          <Star size={18} className={n <= value ? "fill-current" : ""} />
        </button>
      ))}
    </div>
  );
}

export default function Menu() {
  const { items: cartItems, addToCart, updateQty, removeFromCart } = useCart();
  const { user } = useAuth() || {};
  const location = useLocation();

  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const [dishSearch, setDishSearch] = useState(
    location.state?.category || location.state?.query || ""
  );
  const [sortBy, setSortBy] = useState("popular");

  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [myRating, setMyRating] = useState(0);
  const [myComment, setMyComment] = useState("");
  const [reviewMsg, setReviewMsg] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [restRes, catRes] = await Promise.all([
          api.get("/restaurants"),
          api.get("/categories"),
        ]);
        const list = restRes.data?.restaurants || [];
        setRestaurants(list);
        setSelectedRestaurant(list[0] || null);
        setCategories(catRes.data?.categories || []);
      } catch (e) {
        setErr(e?.response?.data?.message || "Failed to load restaurants");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!selectedRestaurant) {
      setMenuItems([]);
      return;
    }

    const loadMenu = async () => {
      try {
        const { data } = await api.get("/menu", {
          params: { restaurantId: selectedRestaurant._id },
        });
        setMenuItems(data?.menuItems || []);
      } catch {
        setMenuItems([]);
      }
    };

    const loadReviews = async () => {
      try {
        const { data } = await api.get(`/reviews/restaurant/${selectedRestaurant._id}`);
        setReviews(data?.reviews || []);
        setAvgRating(data?.avgRating || 0);
      } catch {
        setReviews([]);
        setAvgRating(0);
      }
    };

    loadMenu();
    loadReviews();
    setMyRating(0);
    setMyComment("");
    setReviewMsg("");
  }, [selectedRestaurant]);

  const filteredDishes = useMemo(() => {
    let items = menuItems.filter((item) => item.isAvailable !== false);

    if (activeCategory) {
      items = items.filter((item) => item.category === activeCategory);
    }

    if (dishSearch.trim()) {
      const q = dishSearch.toLowerCase();
      items = items.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      );
    }

    if (sortBy === "priceLow") {
      items = [...items].sort((a, b) => a.price - b.price);
    } else if (sortBy === "priceHigh") {
      items = [...items].sort((a, b) => b.price - a.price);
    }

    return items;
  }, [menuItems, activeCategory, dishSearch, sortBy]);

  const qtyOf = (id) => cartItems.find((x) => (x._id || x.id) === id)?.qty || 0;

  const handleAdd = (item) => {
    addToCart({ _id: item._id, name: item.name, price: item.price, image: item.image });
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!myRating) {
      setReviewMsg("Pick a star rating first.");
      return;
    }
    try {
      await api.post("/reviews", {
        restaurantId: selectedRestaurant._id,
        rating: myRating,
        comment: myComment,
      });
      setReviewMsg("Thanks for your review!");
      const { data } = await api.get(`/reviews/restaurant/${selectedRestaurant._id}`);
      setReviews(data?.reviews || []);
      setAvgRating(data?.avgRating || 0);
    } catch (e2) {
      setReviewMsg(e2?.response?.data?.message || "Failed to submit review");
    }
  };

  return (
    <main className="min-h-screen bg-canvas">
      <section className="mx-auto max-w-container px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h1 className="text-2xl font-extrabold text-stone-900">Menu</h1>

          <div className="flex flex-col gap-3 md:flex-row">
            <div className="flex h-12 w-full items-center gap-2 rounded-xl border border-border bg-white px-4 shadow-sm md:w-[300px]">
              <Search size={16} className="shrink-0 text-stone-400" />
              <input
                type="text"
                placeholder="Search dishes..."
                value={dishSearch}
                onChange={(e) => setDishSearch(e.target.value)}
                className="w-full bg-transparent text-sm outline-none placeholder:text-stone-400"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-12 rounded-xl border border-border bg-white px-4 text-sm font-semibold text-stone-700 shadow-sm outline-none"
            >
              <option value="popular">Sort: Popular</option>
              <option value="priceLow">Price: Low to High</option>
              <option value="priceHigh">Price: High to Low</option>
            </select>
          </div>
        </div>

        {err ? <div className="mb-4 text-sm font-semibold text-danger">{err}</div> : null}

        {loading ? (
          <div className="muted">Loading menu...</div>
        ) : !restaurants.length ? (
          <div className="rounded-card border border-dashed border-border bg-white p-8 text-center text-sm text-muted">
            No restaurants available yet.
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
            <div className="rounded-card bg-white p-4 shadow-sm">
              <h2 className="mb-4 text-lg font-bold text-stone-900">Restaurants</h2>

              <div className="space-y-3">
                {restaurants.map((restaurant) => {
                  const active = selectedRestaurant?._id === restaurant._id;

                  return (
                    <button
                      key={restaurant._id}
                      type="button"
                      onClick={() => {
                        setSelectedRestaurant(restaurant);
                        setActiveCategory("");
                      }}
                      className={`w-full rounded-2xl border p-3 text-left transition ${
                        active
                          ? "border-brand/60 bg-brand-50"
                          : "border-border bg-white hover:border-brand/30"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {restaurant.coverImage ? (
                          <img
                            src={restaurant.coverImage}
                            alt={restaurant.name}
                            className="h-16 w-16 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="h-16 w-16 rounded-xl bg-canvas" />
                        )}

                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-bold text-stone-900">
                            {restaurant.name}
                          </h3>
                          <p className="text-xs text-muted">{restaurant.location}</p>
                          <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-brand">
                            <Star size={11} className="fill-current" />
                            {restaurant.rating}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-card bg-white p-4 shadow-sm">
              <div className="mb-5 rounded-xl bg-canvas p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-stone-900">
                      {selectedRestaurant ? selectedRestaurant.name : "Select a restaurant"}
                    </h2>
                    <p className="mt-1 text-sm text-muted">
                      {selectedRestaurant
                        ? `${selectedRestaurant.location} • Rating ${selectedRestaurant.rating}`
                        : "Choose a restaurant from the left side."}
                    </p>
                  </div>
                  {reviews.length ? (
                    <div className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-bold text-stone-900 shadow-sm">
                      <Star size={14} className="fill-current text-brand" />
                      {avgRating}
                      <span className="text-xs font-medium text-muted">
                        ({reviews.length} review{reviews.length === 1 ? "" : "s"})
                      </span>
                    </div>
                  ) : null}
                </div>
              </div>

              {categories.length ? (
                <div className="mb-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveCategory("")}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                      !activeCategory ? "bg-brand text-white" : "bg-canvas text-stone-700"
                    }`}
                  >
                    All
                  </button>
                  {categories.map((c) => (
                    <button
                      key={c._id}
                      type="button"
                      onClick={() => setActiveCategory(c.name)}
                      className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                        activeCategory === c.name ? "bg-brand text-white" : "bg-canvas text-stone-700"
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              ) : null}

              <h3 className="mb-4 text-lg font-bold text-stone-900">Dishes</h3>

              {filteredDishes.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border bg-canvas p-5 text-center text-sm text-muted">
                  No dishes found.
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredDishes.map((item) => {
                    const qty = qtyOf(item._id);

                    return (
                      <div
                        key={item._id}
                        className="overflow-hidden rounded-card border border-border bg-white transition hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden bg-canvas">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          ) : null}
                        </div>

                        <div className="p-4">
                          <div className="mb-2 flex items-start justify-between gap-2">
                            <div>
                              <h4 className="text-sm font-bold text-stone-900">{item.name}</h4>
                              <p className="text-xs text-muted">{item.category}</p>
                            </div>
                          </div>

                          <div className="mb-3 flex items-center justify-between">
                            <span className="text-base font-extrabold text-brand">
                              {fmtRs(item.price)}
                            </span>
                            <span className="text-xs font-semibold text-success">Available</span>
                          </div>

                          {qty > 0 ? (
                            <div className="flex items-center justify-between rounded-lg border border-border bg-canvas p-1">
                              <button
                                type="button"
                                onClick={() =>
                                  qty <= 1 ? removeFromCart(item._id) : updateQty(item._id, qty - 1)
                                }
                                className="grid h-8 w-8 place-items-center rounded-md text-stone-600 transition hover:bg-white"
                                aria-label="Decrease quantity"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="text-sm font-bold text-stone-900">{qty} in cart</span>
                              <button
                                type="button"
                                onClick={() => updateQty(item._id, qty + 1)}
                                className="grid h-8 w-8 place-items-center rounded-md text-stone-600 transition hover:bg-white"
                                aria-label="Increase quantity"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleAdd(item)}
                              className="w-full rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 active:scale-[0.98]"
                            >
                              Add to Cart
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {selectedRestaurant ? (
                <div className="mt-8 border-t border-border pt-6">
                  <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-stone-900">
                    <MessageSquare size={18} /> Reviews
                  </h3>

                  {user ? (
                    <form
                      onSubmit={submitReview}
                      className="mb-5 rounded-xl border border-border bg-canvas p-4"
                    >
                      <p className="mb-2 text-sm font-semibold text-stone-800">
                        Rate {selectedRestaurant.name}
                      </p>
                      <StarPicker value={myRating} onChange={setMyRating} />
                      <textarea
                        value={myComment}
                        onChange={(e) => setMyComment(e.target.value)}
                        placeholder="Share your experience (optional)"
                        rows="2"
                        className="mt-3 w-full resize-none rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none"
                      />
                      <div className="mt-3 flex items-center gap-3">
                        <button
                          type="submit"
                          className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
                        >
                          Submit review
                        </button>
                        {reviewMsg ? (
                          <span className="text-xs font-medium text-muted">{reviewMsg}</span>
                        ) : null}
                      </div>
                    </form>
                  ) : (
                    <p className="mb-5 text-sm text-muted">Log in to leave a review.</p>
                  )}

                  {reviews.length === 0 ? (
                    <p className="text-sm text-muted">No reviews yet. Be the first!</p>
                  ) : (
                    <div className="space-y-3">
                      {reviews.map((r) => (
                        <div key={r._id} className="rounded-xl border border-border p-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-stone-900">
                              {r.userId?.fullname || "Anonymous"}
                            </span>
                            <span className="flex items-center gap-1 text-xs font-bold text-brand">
                              <Star size={12} className="fill-current" />
                              {r.rating}
                            </span>
                          </div>
                          {r.comment ? (
                            <p className="mt-1 text-sm text-stone-600">{r.comment}</p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
