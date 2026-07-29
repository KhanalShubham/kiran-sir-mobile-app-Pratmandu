import { Router } from "express";
import {
  listActiveAnnouncements,
  listAllAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from "../controllers/announcement.controller.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

router.get("/", listActiveAnnouncements);
router.get("/admin", protect, adminOnly, listAllAnnouncements);
router.post("/", protect, adminOnly, createAnnouncement);
router.put("/:id", protect, adminOnly, updateAnnouncement);
router.delete("/:id", protect, adminOnly, deleteAnnouncement);

export { router };
export default router;
