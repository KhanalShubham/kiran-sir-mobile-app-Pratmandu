import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import Menu from "../pages/Menu";
import Cart from "../pages/Cart";
import Checkout from "../pages/Checkout";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Profile from "../pages/Profile";
import MyOrders from "../pages/MyOrders";
import NotFound from "../pages/Notfound";
import ProtectedRoute from "./ProtectedRoute";
import AdminRoute from "./AdminRoute";
import DashboardLayout from "../components/dashboard/DashboardLayout";
import DashboardOverview from "../pages/dashboard/DashboardOverview";
import DashboardOrders from "../pages/dashboard/DashboardOrders";
import DashboardMenu from "../pages/dashboard/DashboardMenu";
import DashboardRestaurants from "../pages/dashboard/DashboardRestaurants";
import DashboardUsers from "../pages/dashboard/DashboardUsers";
import DashboardCategories from "../pages/dashboard/DashboardCategories";
import DashboardCoupons from "../pages/dashboard/DashboardCoupons";
import DashboardReviews from "../pages/dashboard/DashboardReviews";
import DashboardBanners from "../pages/dashboard/DashboardBanners";
import DashboardAnnouncements from "../pages/dashboard/DashboardAnnouncements";
import DashboardSettings from "../pages/dashboard/DashboardSettings";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/menu" element={<Menu />} />
      <Route path="/cart" element={<Cart />} />
      <Route
        path="/checkout"
        element={
          <ProtectedRoute>
            <Checkout />
          </ProtectedRoute>
        }
      />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/orders"
        element={
          <ProtectedRoute>
            <MyOrders />
          </ProtectedRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <AdminRoute>
            <DashboardLayout />
          </AdminRoute>
        }
      >
        <Route index element={<DashboardOverview />} />
        <Route path="orders" element={<DashboardOrders />} />
        <Route path="menu" element={<DashboardMenu />} />
        <Route path="restaurants" element={<DashboardRestaurants />} />
        <Route path="categories" element={<DashboardCategories />} />
        <Route path="coupons" element={<DashboardCoupons />} />
        <Route path="reviews" element={<DashboardReviews />} />
        <Route path="banners" element={<DashboardBanners />} />
        <Route path="announcements" element={<DashboardAnnouncements />} />
        <Route path="users" element={<DashboardUsers />} />
        <Route path="settings" element={<DashboardSettings />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}