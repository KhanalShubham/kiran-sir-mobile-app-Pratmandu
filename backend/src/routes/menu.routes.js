import { Router } from "express";
import {
  listMenuItems,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from "../controllers/menu.controller.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

router.get("/", listMenuItems);
router.get("/:id", getMenuItem);
router.post("/", protect, adminOnly, createMenuItem);
router.put("/:id", protect, adminOnly, updateMenuItem);
router.delete("/:id", protect, adminOnly, deleteMenuItem);

export { router };
export default router;
