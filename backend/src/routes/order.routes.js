import { Router } from "express";
import {
  checkout,
  myOrders,
  listOrders,
  updateOrderStatus,
  getStats,
} from "../controllers/order.controller.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

router.post("/checkout", protect, checkout);
router.get("/mine", protect, myOrders);
router.get("/stats", protect, adminOnly, getStats);
router.get("/", protect, adminOnly, listOrders);
router.patch("/:id/status", protect, adminOnly, updateOrderStatus);

export { router };
export default router;
