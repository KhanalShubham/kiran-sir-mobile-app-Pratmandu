import * as BannerModule from "../models/Banner.js";

const Banner = BannerModule.default || BannerModule.Banner;

export async function listActiveBanners(req, res) {
  try {
    const banners = await Banner.find({ active: true }).sort({ order: 1, createdAt: -1 });
    return res.json({ banners });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load banners" });
  }
}

export async function listAllBanners(req, res) {
  try {
    const banners = await Banner.find().sort({ order: 1, createdAt: -1 });
    return res.json({ banners });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load banners" });
  }
}

export async function createBanner(req, res) {
  try {
    const { title, subtitle, image, ctaText, ctaLink, active, order } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ message: "title required" });
    }

    const banner = await Banner.create({
      title: String(title).trim(),
      subtitle: subtitle ? String(subtitle).trim() : "",
      image: image ? String(image).trim() : "",
      ctaText: ctaText ? String(ctaText).trim() : "",
      ctaLink: ctaLink ? String(ctaLink).trim() : "",
      active: active === undefined ? true : Boolean(active),
      order: order === undefined ? 0 : Number(order),
    });

    return res.status(201).json({ banner });
  } catch (err) {
    return res.status(500).json({ message: "Create banner failed" });
  }
}

export async function updateBanner(req, res) {
  try {
    const { id } = req.params;
    const { title, subtitle, image, ctaText, ctaLink, active, order } = req.body;

    const banner = await Banner.findById(id);
    if (!banner) return res.status(404).json({ message: "Banner not found" });

    if (title !== undefined) banner.title = String(title).trim();
    if (subtitle !== undefined) banner.subtitle = String(subtitle).trim();
    if (image !== undefined) banner.image = String(image).trim();
    if (ctaText !== undefined) banner.ctaText = String(ctaText).trim();
    if (ctaLink !== undefined) banner.ctaLink = String(ctaLink).trim();
    if (active !== undefined) banner.active = Boolean(active);
    if (order !== undefined) banner.order = Number(order);

    await banner.save();

    return res.json({ banner });
  } catch (err) {
    return res.status(400).json({ message: "Update banner failed" });
  }
}

export async function deleteBanner(req, res) {
  try {
    const { id } = req.params;
    const banner = await Banner.findById(id);
    if (!banner) return res.status(404).json({ message: "Banner not found" });

    await banner.deleteOne();
    return res.json({ ok: true });
  } catch (err) {
    return res.status(400).json({ message: "Delete banner failed" });
  }
}
