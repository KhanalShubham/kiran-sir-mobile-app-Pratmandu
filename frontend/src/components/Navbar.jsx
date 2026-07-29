import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { Search, ShoppingCart, User, LogOut, Menu as MenuIcon, X, LayoutDashboard, ClipboardList } from "lucide-react";
import logo from "../assets/logo.png";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

const navLinkClass = ({ isActive }) =>
  `relative px-1 py-2 text-sm font-semibold transition-colors ${
    isActive ? "text-brand" : "text-stone-600 hover:text-stone-900"
  }`;

export default function Navbar({ cartCount: cartCountProp = 0, onSearch }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth() || {};
  const { count } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  const cartCount = Number.isFinite(count) ? count : cartCountProp;

  const handleSubmit = (e) => {
    e.preventDefault();
    const q = e.currentTarget.search.value.trim();
    if (onSearch) onSearch(q);
    navigate("/menu");
  };

  const handleLogout = () => {
    if (logout) logout();
    setMobileOpen(false);
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex h-16 max-w-container items-center gap-4 px-4 sm:px-6 lg:gap-8">
        <NavLink to="/" className="flex shrink-0 items-center gap-2" aria-label="Pratmandu home">
          <img className="h-9 w-9 object-contain" src={logo} alt="" />
          <span className="hidden text-lg font-extrabold tracking-tight text-stone-900 sm:inline">
            Pratmandu
          </span>
        </NavLink>

        <form
          onSubmit={handleSubmit}
          className="hidden max-w-md flex-1 items-center gap-2 rounded-xl border border-border bg-canvas px-3.5 py-2.5 transition focus-within:border-brand/50 focus-within:bg-white focus-within:shadow-focus md:flex"
          role="search"
        >
          <Search size={18} className="shrink-0 text-stone-400" aria-hidden="true" />
          <input
            name="search"
            className="w-full bg-transparent text-sm font-medium text-stone-900 outline-none placeholder:text-stone-400"
            placeholder="Search momo, chowmein, restaurants..."
            autoComplete="off"
            aria-label="Search food and restaurants"
          />
        </form>

        <nav className="ml-auto hidden items-center gap-6 md:flex" aria-label="Primary">
          <NavLink to="/" className={navLinkClass} end>
            Home
          </NavLink>
          <NavLink to="/menu" className={navLinkClass}>
            Menu
          </NavLink>
          {user?.role === "admin" ? (
            <NavLink to="/dashboard" className={navLinkClass}>
              Dashboard
            </NavLink>
          ) : null}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <button
            type="button"
            onClick={() => navigate("/menu")}
            className="grid h-10 w-10 place-items-center rounded-xl text-stone-500 transition hover:bg-canvas hover:text-stone-900 md:hidden"
            aria-label="Search"
          >
            <Search size={20} />
          </button>

          <NavLink
            to="/cart"
            className="relative grid h-10 w-10 place-items-center rounded-xl text-stone-600 transition hover:bg-canvas hover:text-stone-900"
            aria-label={`Cart, ${cartCount} item${cartCount === 1 ? "" : "s"}`}
          >
            <ShoppingCart size={20} />
            <AnimatePresence>
              {cartCount > 0 && (
                <Motion.span
                  key={cartCount}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 20 }}
                  className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-brand text-[11px] font-bold text-white shadow-sm"
                >
                  {cartCount > 9 ? "9+" : cartCount}
                </Motion.span>
              )}
            </AnimatePresence>
          </NavLink>

          {user ? (
            <div className="hidden items-center gap-2 md:flex">
              {user.role === "admin" ? (
                <NavLink
                  to="/dashboard"
                  className="grid h-10 w-10 place-items-center rounded-xl text-stone-600 transition hover:bg-canvas hover:text-stone-900"
                  aria-label="Dashboard"
                >
                  <LayoutDashboard size={20} />
                </NavLink>
              ) : null}
              <NavLink
                to="/orders"
                className="grid h-10 w-10 place-items-center rounded-xl text-stone-600 transition hover:bg-canvas hover:text-stone-900"
                aria-label="My Orders"
              >
                <ClipboardList size={20} />
              </NavLink>
              <NavLink
                to="/profile"
                className="grid h-10 w-10 place-items-center rounded-xl text-stone-600 transition hover:bg-canvas hover:text-stone-900"
                aria-label="Profile"
              >
                <User size={20} />
              </NavLink>
              <button
                type="button"
                onClick={handleLogout}
                className="grid h-10 w-10 place-items-center rounded-xl text-stone-500 transition hover:bg-canvas hover:text-brand"
                aria-label="Log out"
              >
                <LogOut size={19} />
              </button>
            </div>
          ) : (
            <NavLink
              to="/login"
              className="hidden shrink-0 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-brand transition hover:bg-brand-600 md:inline-block"
            >
              Log in
            </NavLink>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-xl text-stone-600 transition hover:bg-canvas md:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <Motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden border-t border-border bg-white md:hidden"
          >
            <nav className="flex flex-col gap-1 px-4 py-3" aria-label="Mobile">
              <NavLink
                to="/"
                end
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm font-semibold ${
                    isActive ? "bg-brand-50 text-brand" : "text-stone-700"
                  }`
                }
              >
                Home
              </NavLink>
              <NavLink
                to="/menu"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm font-semibold ${
                    isActive ? "bg-brand-50 text-brand" : "text-stone-700"
                  }`
                }
              >
                Menu
              </NavLink>
              {user ? (
                <>
                  {user.role === "admin" ? (
                    <NavLink
                      to="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `rounded-lg px-3 py-2.5 text-sm font-semibold ${
                          isActive ? "bg-brand-50 text-brand" : "text-stone-700"
                        }`
                      }
                    >
                      Dashboard
                    </NavLink>
                  ) : null}
                  <NavLink
                    to="/orders"
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `rounded-lg px-3 py-2.5 text-sm font-semibold ${
                        isActive ? "bg-brand-50 text-brand" : "text-stone-700"
                      }`
                    }
                  >
                    My Orders
                  </NavLink>
                  <NavLink
                    to="/profile"
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `rounded-lg px-3 py-2.5 text-sm font-semibold ${
                        isActive ? "bg-brand-50 text-brand" : "text-stone-700"
                      }`
                    }
                  >
                    Profile
                  </NavLink>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-brand"
                  >
                    Log out
                  </button>
                </>
              ) : (
                <NavLink
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="mt-1 rounded-lg bg-brand px-3 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Log in
                </NavLink>
              )}
            </nav>
          </Motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
