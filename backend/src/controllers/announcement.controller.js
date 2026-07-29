import * as AnnouncementModule from "../models/Announcement.js";

const Announcement = AnnouncementModule.default || AnnouncementModule.Announcement;

export async function listActiveAnnouncements(req, res) {
  try {
    const announcements = await Announcement.find({ active: true }).sort({ createdAt: -1 });
    return res.json({ announcements });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load announcements" });
  }
}

export async function listAllAnnouncements(req, res) {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 });
    return res.json({ announcements });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load announcements" });
  }
}

export async function createAnnouncement(req, res) {
  try {
    const { message, type, active } = req.body;

    if (!message || !String(message).trim()) {
      return res.status(400).json({ message: "message required" });
    }
    if (type && !["info", "warning", "success"].includes(type)) {
      return res.status(400).json({ message: "Invalid type" });
    }

    const announcement = await Announcement.create({
      message: String(message).trim(),
      type: type || "info",
      active: active === undefined ? true : Boolean(active),
    });

    return res.status(201).json({ announcement });
  } catch (err) {
    return res.status(500).json({ message: "Create announcement failed" });
  }
}

export async function updateAnnouncement(req, res) {
  try {
    const { id } = req.params;
    const { message, type, active } = req.body;

    const announcement = await Announcement.findById(id);
    if (!announcement) return res.status(404).json({ message: "Announcement not found" });

    if (message !== undefined) announcement.message = String(message).trim();
    if (type !== undefined) announcement.type = type;
    if (active !== undefined) announcement.active = Boolean(active);

    await announcement.save();

    return res.json({ announcement });
  } catch (err) {
    return res.status(400).json({ message: "Update announcement failed" });
  }
}

export async function deleteAnnouncement(req, res) {
  try {
    const { id } = req.params;
    const announcement = await Announcement.findById(id);
    if (!announcement) return res.status(404).json({ message: "Announcement not found" });

    await announcement.deleteOne();
    return res.json({ ok: true });
  } catch (err) {
    return res.status(400).json({ message: "Delete announcement failed" });
  }
}
