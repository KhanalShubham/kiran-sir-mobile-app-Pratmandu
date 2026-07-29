import { Router } from "express";
import { getSettings, updateSettings } from "../controllers/setting.controller.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

router.get("/", getSettings);
router.put("/", protect, adminOnly, updateSettings);

export { router };
export default router;
