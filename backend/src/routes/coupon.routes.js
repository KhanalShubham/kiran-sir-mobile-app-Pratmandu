import { Router } from "express";
import {
  listCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  validateCoupon,
} from "../controllers/coupon.controller.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

router.post("/validate", protect, validateCoupon);
router.get("/", protect, adminOnly, listCoupons);
router.post("/", protect, adminOnly, createCoupon);
router.put("/:id", protect, adminOnly, updateCoupon);
router.delete("/:id", protect, adminOnly, deleteCoupon);

export { router };
export default router;
