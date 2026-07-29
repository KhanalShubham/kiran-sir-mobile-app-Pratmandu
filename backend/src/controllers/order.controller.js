import * as OrderModule from "../models/Order.js";
import * as MenuItemModule from "../models/MenuItem.js";
import * as UserModule from "../models/User.js";
import * as CouponModule from "../models/Coupon.js";
import * as SettingModule from "../models/Setting.js";
import { computeDiscount } from "./coupon.controller.js";

const Order = OrderModule.default || OrderModule.Order;
const MenuItem = MenuItemModule.default || MenuItemModule.MenuItem;
const User = UserModule.default || UserModule.User;
const Coupon = CouponModule.default || CouponModule.Coupon;
const Setting = SettingModule.default || SettingModule.Setting;

export async function checkout(req, res) {
  try {
    const { items, couponCode } = req.body;

    if (!Array.isArray(items) || !items.length) {
      return res.status(400).json({ message: "items required" });
    }

    const menuItems = await MenuItem.find({
      _id: { $in: items.map((i) => i.menuItemId) },
    });

    const priceById = new Map(menuItems.map((m) => [String(m._id), m.price]));

    const orderItems = items.map((i) => {
      const price = priceById.get(String(i.menuItemId));
      if (price === undefined) throw new Error("Invalid menu item in cart");
      return {
        menuItemId: i.menuItemId,
        qty: Math.max(1, Number(i.qty || 1)),
        priceSnapshot: price,
      };
    });

    const subtotal = orderItems.reduce((sum, i) => sum + i.priceSnapshot * i.qty, 0);

    let discount = 0;
    let appliedCode = null;

    if (couponCode) {
      const coupon = await Coupon.findOne({ code: String(couponCode).trim().toUpperCase() });
      if (!coupon) return res.status(400).json({ message: "Invalid coupon code" });

      const result = await computeDiscount(coupon, subtotal);
      if (!result.ok) return res.status(400).json({ message: result.message });

      discount = result.discount;
      appliedCode = coupon.code;
    }

    const settings = (await Setting.findOne()) || {};
    const afterDiscount = Math.max(0, subtotal - discount);

    const deliveryFee =
      settings.freeDeliveryThreshold && afterDiscount >= settings.freeDeliveryThreshold
        ? 0
        : settings.deliveryFee || 0;

    const taxAmount = settings.taxPercent
      ? Math.round((afterDiscount * settings.taxPercent) / 100)
      : 0;

    const total = afterDiscount + deliveryFee + taxAmount;

    const order = await Order.create({
      userId: req.user.id,
      items: orderItems,
      subtotal,
      couponCode: appliedCode,
      discount,
      deliveryFee,
      taxAmount,
      total,
      status: "pending",
    });

    return res.status(201).json({ order });
  } catch (err) {
    return res.status(400).json({ message: err.message || "Checkout failed" });
  }
}

export async function myOrders(req, res) {
  try {
    const orders = await Order.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .populate("items.menuItemId", "name price image");
    return res.json({ orders });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load orders" });
  }
}

export async function listOrders(req, res) {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .populate("userId", "fullname email")
      .populate("items.menuItemId", "name price image");

    return res.json({ orders });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load orders" });
  }
}

export async function updateOrderStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowed = ["pending", "paid", "preparing", "delivered", "cancelled"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.status = status;
    await order.save();

    return res.json({ order });
  } catch (err) {
    return res.status(400).json({ message: "Update order failed" });
  }
}

export async function getStats(req, res) {
  try {
    const [revenueAgg, statusAgg, totalUsers, totalMenuItems, recentOrders, topItemsAgg] =
      await Promise.all([
        Order.aggregate([
          { $match: { status: { $ne: "cancelled" } } },
          { $group: { _id: null, revenue: { $sum: "$total" }, count: { $sum: 1 } } },
        ]),
        Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
        User.countDocuments(),
        MenuItem.countDocuments(),
        Order.find().sort({ createdAt: -1 }).limit(5).populate("userId", "fullname email"),
        Order.aggregate([
          { $unwind: "$items" },
          {
            $group: {
              _id: "$items.menuItemId",
              qty: { $sum: "$items.qty" },
              revenue: { $sum: { $multiply: ["$items.qty", "$items.priceSnapshot"] } },
            },
          },
          { $sort: { qty: -1 } },
          { $limit: 5 },
          {
            $lookup: {
              from: "menuitems",
              localField: "_id",
              foreignField: "_id",
              as: "menuItem",
            },
          },
        ]),
      ]);

    const ordersByStatus = { pending: 0, paid: 0, preparing: 0, delivered: 0, cancelled: 0 };
    statusAgg.forEach((s) => {
      ordersByStatus[s._id] = s.count;
    });

    const topMenuItems = topItemsAgg.map((t) => ({
      menuItemId: t._id,
      name: t.menuItem?.[0]?.name || "Unknown",
      qty: t.qty,
      revenue: t.revenue,
    }));

    return res.json({
      totalRevenue: revenueAgg[0]?.revenue || 0,
      totalOrders: await Order.countDocuments(),
      totalUsers,
      totalMenuItems,
      ordersByStatus,
      recentOrders,
      topMenuItems,
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load stats" });
  }
}
