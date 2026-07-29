import { Router } from "express";
import {
  listByRestaurant,
  listAllReviews,
  upsertReview,
  deleteReview,
} from "../controllers/review.controller.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

router.get("/", protect, adminOnly, listAllReviews);
router.get("/restaurant/:restaurantId", listByRestaurant);
router.post("/", protect, upsertReview);
router.delete("/:id", protect, deleteReview);

export { router };
export default router;
