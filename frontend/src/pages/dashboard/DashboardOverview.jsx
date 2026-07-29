import { useEffect, useState } from "react";
import { DollarSign, ShoppingBag, Users, UtensilsCrossed } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../../api/axios";
import StatCard from "../../components/dashboard/StatCard";
import { useAuth } from "../../context/AuthContext";

function fmtRs(n) {
  return `Rs. ${Math.round(Number(n || 0)).toLocaleString()}`;
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

const STATUS_LABELS = {
  pending: "Pending",
  paid: "Paid",
  preparing: "Preparing",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function DashboardOverview() {
  const { user } = useAuth() || {};
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/orders/stats");
        setStats(data);
      } catch (e) {
        setErr(e?.response?.data?.message || "Failed to load stats");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div className="muted">Loading dashboard...</div>;
  if (err) return <div className="text-sm font-semibold text-danger">{err}</div>;

  const chartData = Object.entries(stats.ordersByStatus || {}).map(([status, count]) => ({
    status: STATUS_LABELS[status] || status,
    count,
  }));

  const firstName = (user?.fullname || "Admin").split(" ")[0];
  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">
          {greeting()}, {firstName}
        </h1>
        <p className="text-sm text-muted">{today} — here's how the store is doing.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={DollarSign} label="Total revenue" value={fmtRs(stats.totalRevenue)} />
        <StatCard icon={ShoppingBag} label="Total orders" value={stats.totalOrders} />
        <StatCard icon={Users} label="Total users" value={stats.totalUsers} />
        <StatCard icon={UtensilsCrossed} label="Menu items" value={stats.totalMenuItems} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-card border border-border bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-bold text-stone-900">Orders by status</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid vertical={false} stroke="#e7e5e4" />
                <XAxis dataKey="status" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: "#faf9f8" }} />
                <Bar dataKey="count" fill="#7f1d1d" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-card border border-border bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-bold text-stone-900">Top menu items</h2>
          {!stats.topMenuItems?.length ? (
            <p className="text-sm text-muted">No orders yet.</p>
          ) : (
            <ul className="space-y-3">
              {stats.topMenuItems.map((item) => (
                <li key={item.menuItemId} className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-stone-800">{item.name}</span>
                  <span className="text-muted">
                    {item.qty} sold · {fmtRs(item.revenue)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="rounded-card border border-border bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-bold text-stone-900">Recent orders</h2>
        {!stats.recentOrders?.length ? (
          <p className="text-sm text-muted">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-bold uppercase text-muted">
                  <th className="py-2 pr-4">Customer</th>
                  <th className="py-2 pr-4">Total</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((o) => (
                  <tr key={o._id} className="border-b border-border last:border-0">
                    <td className="py-2.5 pr-4 font-semibold text-stone-800">
                      {o.userId?.fullname || o.userId?.email || "Unknown"}
                    </td>
                    <td className="py-2.5 pr-4">{fmtRs(o.total)}</td>
                    <td className="py-2.5 pr-4 capitalize">{o.status}</td>
                    <td className="py-2.5 pr-4 text-muted">
                      {new Date(o.createdAt).toLocaleDateString()}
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
