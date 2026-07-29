import * as SettingModule from "../models/Setting.js";

const Setting = SettingModule.default || SettingModule.Setting;

async function getOrCreateSettings() {
  let settings = await Setting.findOne();
  if (!settings) settings = await Setting.create({});
  return settings;
}

export async function getSettings(req, res) {
  try {
    const settings = await getOrCreateSettings();
    return res.json({ settings });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load settings" });
  }
}

export async function updateSettings(req, res) {
  try {
    const { siteName, supportEmail, supportPhone, deliveryFee, freeDeliveryThreshold, taxPercent } =
      req.body;

    const settings = await getOrCreateSettings();

    if (siteName !== undefined) settings.siteName = String(siteName).trim();
    if (supportEmail !== undefined) settings.supportEmail = String(supportEmail).trim();
    if (supportPhone !== undefined) settings.supportPhone = String(supportPhone).trim();
    if (deliveryFee !== undefined) settings.deliveryFee = Math.max(0, Number(deliveryFee));
    if (freeDeliveryThreshold !== undefined)
      settings.freeDeliveryThreshold = Math.max(0, Number(freeDeliveryThreshold));
    if (taxPercent !== undefined)
      settings.taxPercent = Math.min(100, Math.max(0, Number(taxPercent)));

    await settings.save();

    return res.json({ settings });
  } catch (err) {
    return res.status(400).json({ message: "Failed to update settings" });
  }
}
