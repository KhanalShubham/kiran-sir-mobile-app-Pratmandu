import mongoose from "mongoose";

const settingSchema = new mongoose.Schema(
  {
    siteName: { type: String, default: "Pratmandu" },
    supportEmail: { type: String, default: "support@pratmandu.com" },
    supportPhone: { type: String, default: "" },
    deliveryFee: { type: Number, default: 30, min: 0 },
    freeDeliveryThreshold: { type: Number, default: 0, min: 0 },
    taxPercent: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true }
);

const Setting = mongoose.model("Setting", settingSchema);

export { Setting };
export default Setting;
