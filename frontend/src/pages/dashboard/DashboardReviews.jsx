import { useEffect, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import api from "../../api/axios";

export default function DashboardReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/reviews");
        setReviews(data.reviews || []);
      } catch (e) {
        setErr(e?.response?.data?.message || "Failed to load reviews");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const remove = async (r) => {
    if (!window.confirm("Delete this review?")) return;
    try {
      await api.delete(`/reviews/${r._id}`);
      setReviews((prev) => prev.filter((x) => x._id !== r._id));
    } catch (e) {
      setErr(e?.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-stone-900">Reviews</h1>

      {err ? <div className="text-sm font-semibold text-danger">{err}</div> : null}

      <div className="rounded-card border border-border bg-white shadow-sm">
        {loading ? (
          <div className="p-5 text-sm text-muted">Loading reviews...</div>
        ) : !reviews.length ? (
          <div className="p-5 text-sm text-muted">No reviews yet.</div>
        ) : (
          <div className="divide-y divide-border">
            {reviews.map((r) => (
              <div key={r._id} className="flex items-start justify-between gap-4 px-4 py-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-stone-900">
                      {r.restaurantId?.name || "Unknown restaurant"}
                    </span>
                    <span className="flex items-center gap-0.5 rounded-full bg-admin-50 px-2 py-0.5 text-xs font-bold text-admin">
                      <Star size={11} className="fill-current" />
                      {r.rating}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-muted">
                    {r.userId?.fullname} · {r.userId?.email} ·{" "}
                    {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                  {r.comment ? (
                    <p className="mt-1.5 text-sm text-stone-700">{r.comment}</p>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => remove(r)}
                  className="shrink-0 rounded-lg border border-red-200 p-2 text-danger transition hover:bg-red-50"
                  aria-label="Delete review"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
