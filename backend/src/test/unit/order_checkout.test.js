import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Order.js", () => {
  const create = vi.fn();
  return { default: { create }, Order: { create } };
});
vi.mock("../../models/MenuItem.js", () => {
  const find = vi.fn();
  return { default: { find }, MenuItem: { find } };
});
vi.mock("../../models/Coupon.js", () => {
  const findOne = vi.fn();
  return { default: { findOne }, Coupon: { findOne } };
});
vi.mock("../../models/Setting.js", () => {
  const findOne = vi.fn();
  return { default: { findOne }, Setting: { findOne } };
});

import Order from "../../models/Order.js";
import MenuItem from "../../models/MenuItem.js";
import Setting from "../../models/Setting.js";
import Coupon from "../../models/Coupon.js";
import { checkout } from "../../controllers/order.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("checkout", () => {
  it("rejects an empty cart", async () => {
    const req = { body: { items: [] }, user: { id: "u1" } };
    const res = mockRes();

    await checkout(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("rejects an item that no longer exists", async () => {
    MenuItem.find.mockResolvedValue([]);
    const req = { body: { items: [{ menuItemId: "m1", qty: 1 }] }, user: { id: "u1" } };
    const res = mockRes();

    await checkout(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "Invalid menu item in cart" });
  });

  it("computes totals and creates the order", async () => {
    MenuItem.find.mockResolvedValue([{ _id: "m1", price: 100 }]);
    Setting.findOne.mockResolvedValue({ deliveryFee: 30, freeDeliveryThreshold: 0, taxPercent: 0 });
    Order.create.mockResolvedValue({ _id: "o1", total: 230 });

    const req = { body: { items: [{ menuItemId: "m1", qty: 2 }] }, user: { id: "u1" } };
    const res = mockRes();

    await checkout(req, res);

    expect(Order.create).toHaveBeenCalledWith(
      expect.objectContaining({ userId: "u1", subtotal: 200, deliveryFee: 30, total: 230 })
    );
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it("rejects an invalid coupon code", async () => {
    MenuItem.find.mockResolvedValue([{ _id: "m1", price: 100 }]);
    Coupon.findOne.mockResolvedValue(null);

    const req = {
      body: { items: [{ menuItemId: "m1", qty: 1 }], couponCode: "NOPE" },
      user: { id: "u1" },
    };
    const res = mockRes();

    await checkout(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "Invalid coupon code" });
  });
});
