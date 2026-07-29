import { Link } from "react-router-dom";
import { UtensilsCrossed } from "lucide-react";

export default function NotFound() {
  return (
    <div className="page">
      <main className="container pagepad flex flex-1 flex-col items-center justify-center gap-4 py-24 text-center">
        <div className="grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand">
          <UtensilsCrossed size={28} />
        </div>
        <h1 className="text-2xl font-extrabold text-stone-900">Page not found</h1>
        <p className="max-w-sm text-sm font-medium text-muted">
          The page you’re looking for doesn’t exist or may have moved.
        </p>
        <Link
          to="/"
          className="mt-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-brand transition hover:bg-brand-600"
        >
          Go home
        </Link>
      </main>
    </div>
  );
}
