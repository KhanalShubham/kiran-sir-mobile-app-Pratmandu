import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import connectDB from "./src/config/db.js";
import { notFound, errorHandler } from "./src/middleware/error.js";
import { apiLimiter } from "./src/middleware/rateLimit.js";

// import as module so we can handle default OR named export
import * as authRoutesModule from "./src/routes/auth.routes.js";
import * as menuRoutesModule from "./src/routes/menu.routes.js";
import * as orderRoutesModule from "./src/routes/order.routes.js";
import * as restaurantRoutesModule from "./src/routes/restaurant.routes.js";
import * as categoryRoutesModule from "./src/routes/category.routes.js";
import * as couponRoutesModule from "./src/routes/coupon.routes.js";
import * as reviewRoutesModule from "./src/routes/review.routes.js";
import * as settingRoutesModule from "./src/routes/setting.routes.js";
import * as bannerRoutesModule from "./src/routes/banner.routes.js";
import * as announcementRoutesModule from "./src/routes/announcement.routes.js";

dotenv.config();

const app = express();

app.use(helmet({ contentSecurityPolicy: false }));

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));

app.use("/api", apiLimiter);

app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "Pratmandu API running" });
});

// support both export default and export { router }
const authRoutes = authRoutesModule.default || authRoutesModule.router;
app.use("/api/auth", authRoutes);

const menuRoutes = menuRoutesModule.default || menuRoutesModule.router;
app.use("/api/menu", menuRoutes);

const orderRoutes = orderRoutesModule.default || orderRoutesModule.router;
app.use("/api/orders", orderRoutes);

const restaurantRoutes = restaurantRoutesModule.default || restaurantRoutesModule.router;
app.use("/api/restaurants", restaurantRoutes);

const categoryRoutes = categoryRoutesModule.default || categoryRoutesModule.router;
app.use("/api/categories", categoryRoutes);

const couponRoutes = couponRoutesModule.default || couponRoutesModule.router;
app.use("/api/coupons", couponRoutes);

const reviewRoutes = reviewRoutesModule.default || reviewRoutesModule.router;
app.use("/api/reviews", reviewRoutes);

const settingRoutes = settingRoutesModule.default || settingRoutesModule.router;
app.use("/api/settings", settingRoutes);

const bannerRoutes = bannerRoutesModule.default || bannerRoutesModule.router;
app.use("/api/banners", bannerRoutes);

const announcementRoutes = announcementRoutesModule.default || announcementRoutesModule.router;
app.use("/api/announcements", announcementRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

await connectDB();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});