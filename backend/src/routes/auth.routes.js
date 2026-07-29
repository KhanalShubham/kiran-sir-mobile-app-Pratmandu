import { Router } from "express";
import {
  login,
  me,
  register,
  listUsers,
  updateUserRole,
  deleteUser,
  updateMe,
  changeMyPassword,
  deleteMe,
} from "../controllers/auth.controller.js";
import { protect, adminOnly } from "../middleware/auth.js";
import { authLimiter } from "../middleware/rateLimit.js";

const router = Router();

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.get("/me", protect, me);
router.patch("/me", protect, updateMe);
router.patch("/me/password", authLimiter, protect, changeMyPassword);
router.delete("/me", authLimiter, protect, deleteMe);
router.get("/users", protect, adminOnly, listUsers);
router.patch("/users/:id/role", protect, adminOnly, updateUserRole);
router.delete("/users/:id", protect, adminOnly, deleteUser);

// both exports (so server import can never fail)
export { router };
export default router;