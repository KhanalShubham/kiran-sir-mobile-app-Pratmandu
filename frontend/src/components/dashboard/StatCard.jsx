export default function StatCard({ icon: Icon, label, value, accent = "text-admin" }) {
  return (
    <div className="rounded-card border border-border bg-white p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-admin-50 ${accent}`}>
          <Icon size={20} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-muted">{label}</p>
          <p className="truncate text-xl font-extrabold text-stone-900">{value}</p>
        </div>
      </div>
    </div>
  );
}
