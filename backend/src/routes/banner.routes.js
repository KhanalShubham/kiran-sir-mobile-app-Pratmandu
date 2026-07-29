import { Router } from "express";
import {
  listActiveBanners,
  listAllBanners,
  createBanner,
  updateBanner,
  deleteBanner,
} from "../controllers/banner.controller.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

router.get("/", listActiveBanners);
router.get("/admin", protect, adminOnly, listAllBanners);
router.post("/", protect, adminOnly, createBanner);
router.put("/:id", protect, adminOnly, updateBanner);
router.delete("/:id", protect, adminOnly, deleteBanner);

export { router };
export default router;
