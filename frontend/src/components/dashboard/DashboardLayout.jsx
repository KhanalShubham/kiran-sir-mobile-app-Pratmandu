import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  UtensilsCrossed,
  Store,
  Users,
  Tag,
  TicketPercent,
  MessageSquare,
  ShieldCheck,
  Image as ImageIcon,
  Megaphone,
  Settings,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const links = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/dashboard/orders", label: "Orders", icon: ClipboardList },
  { to: "/dashboard/menu", label: "Menu Items", icon: UtensilsCrossed },
  { to: "/dashboard/restaurants", label: "Restaurants", icon: Store },
  { to: "/dashboard/categories", label: "Categories", icon: Tag },
  { to: "/dashboard/coupons", label: "Coupons", icon: TicketPercent },
  { to: "/dashboard/reviews", label: "Reviews", icon: MessageSquare },
  { to: "/dashboard/banners", label: "Banners", icon: ImageIcon },
  { to: "/dashboard/announcements", label: "Announcements", icon: Megaphone },
  { to: "/dashboard/users", label: "Users", icon: Users },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
];

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
    isActive ? "bg-admin text-white shadow-admin" : "text-red-200 hover:bg-white/10 hover:text-white"
  }`;

export default function DashboardLayout() {
  const { user } = useAuth() || {};

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-canvas">
      <div className="mx-auto flex max-w-container gap-6 px-4 py-8 sm:px-6">
        <aside className="hidden w-60 shrink-0 md:block">
          <div className="sticky top-24 rounded-card bg-admin-800 p-3 shadow-lg">
            <div className="mb-2 flex items-center gap-2 rounded-xl bg-white/5 px-3 py-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-admin text-white">
                <ShieldCheck size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wide text-red-200">
                  Admin Panel
                </p>
                <p className="truncate text-sm font-semibold text-white">
                  {user?.fullname || "Administrator"}
                </p>
              </div>
            </div>
            <nav className="flex flex-col gap-1">
              {links.map(({ to, label, icon: Icon, end }) => (
                <NavLink key={to} to={to} end={end} className={linkClass}>
                  <Icon size={18} />
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <nav className="mb-4 flex gap-2 overflow-x-auto rounded-xl bg-admin-800 p-2 md:hidden" aria-label="Dashboard">
            {links.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `shrink-0 rounded-lg px-3 py-2 text-sm font-semibold ${
                    isActive ? "bg-admin text-white" : "text-red-200"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <Outlet />
        </div>
      </div>
    </div>
  );
}
