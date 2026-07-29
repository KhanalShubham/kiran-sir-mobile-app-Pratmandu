import * as CouponModule from "../models/Coupon.js";

const Coupon = CouponModule.default || CouponModule.Coupon;

export async function computeDiscount(coupon, subtotal) {
  if (!coupon.active) return { ok: false, message: "Coupon is inactive" };
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
    return { ok: false, message: "Coupon has expired" };
  }
  if (subtotal < coupon.minOrder) {
    return { ok: false, message: `Minimum order of Rs. ${coupon.minOrder} required` };
  }

  const discount =
    coupon.type === "percent"
      ? Math.round((subtotal * coupon.value) / 100)
      : Math.min(coupon.value, subtotal);

  return { ok: true, discount };
}

export async function listCoupons(req, res) {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    return res.json({ coupons });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load coupons" });
  }
}

export async function createCoupon(req, res) {
  try {
    const { code, type, value, minOrder, expiresAt, active } = req.body;

    if (!code || !type || value === undefined) {
      return res.status(400).json({ message: "code, type, value required" });
    }
    if (!["percent", "flat"].includes(type)) {
      return res.status(400).json({ message: "type must be percent or flat" });
    }

    const exists = await Coupon.findOne({ code: String(code).trim().toUpperCase() });
    if (exists) return res.status(409).json({ message: "Coupon code already exists" });

    const created = await Coupon.create({
      code: String(code).trim().toUpperCase(),
      type,
      value: Number(value),
      minOrder: minOrder === undefined ? 0 : Number(minOrder),
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      active: active === undefined ? true : Boolean(active),
    });

    return res.status(201).json({ coupon: created });
  } catch (err) {
    return res.status(500).json({ message: "Create coupon failed" });
  }
}

export async function updateCoupon(req, res) {
  try {
    const { id } = req.params;
    const { code, type, value, minOrder, expiresAt, active } = req.body;

    const coupon = await Coupon.findById(id);
    if (!coupon) return res.status(404).json({ message: "Coupon not found" });

    if (code !== undefined) coupon.code = String(code).trim().toUpperCase();
    if (type !== undefined) coupon.type = type;
    if (value !== undefined) coupon.value = Number(value);
    if (minOrder !== undefined) coupon.minOrder = Number(minOrder);
    if (expiresAt !== undefined) coupon.expiresAt = expiresAt ? new Date(expiresAt) : null;
    if (active !== undefined) coupon.active = Boolean(active);

    await coupon.save();

    return res.json({ coupon });
  } catch (err) {
    return res.status(400).json({ message: "Update coupon failed" });
  }
}

export async function deleteCoupon(req, res) {
  try {
    const { id } = req.params;
    const coupon = await Coupon.findById(id);
    if (!coupon) return res.status(404).json({ message: "Coupon not found" });

    await coupon.deleteOne();
    return res.json({ ok: true });
  } catch (err) {
    return res.status(400).json({ message: "Delete coupon failed" });
  }
}

export async function validateCoupon(req, res) {
  try {
    const { code, subtotal } = req.body;
    if (!code || subtotal === undefined) {
      return res.status(400).json({ message: "code and subtotal required" });
    }

    const coupon = await Coupon.findOne({ code: String(code).trim().toUpperCase() });
    if (!coupon) return res.status(404).json({ message: "Invalid coupon code" });

    const result = await computeDiscount(coupon, Number(subtotal));
    if (!result.ok) return res.status(400).json({ message: result.message });

    return res.json({ discount: result.discount, code: coupon.code, type: coupon.type, value: coupon.value });
  } catch (err) {
    return res.status(500).json({ message: "Failed to validate coupon" });
  }
}
