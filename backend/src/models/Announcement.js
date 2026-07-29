import mongoose from "mongoose";

const announcementSchema = new mongoose.Schema(
  {
    message: { type: String, required: true, trim: true },
    type: { type: String, enum: ["info", "warning", "success"], default: "info" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Announcement = mongoose.model("Announcement", announcementSchema);

export { Announcement };
export default Announcement;
