import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Order.js", () => {
  const find = vi.fn();
  return { default: { find }, Order: { find } };
});

import Order from "../../models/Order.js";
import { myOrders } from "../../controllers/order.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("myOrders", () => {
  it("returns the current user's orders", async () => {
    const populate = vi.fn().mockResolvedValue([{ _id: "o1" }]);
    const sort = vi.fn().mockReturnValue({ populate });
    Order.find.mockReturnValue({ sort });

    const req = { user: { id: "u1" } };
    const res = mockRes();

    await myOrders(req, res);

    expect(Order.find).toHaveBeenCalledWith({ userId: "u1" });
    expect(res.json).toHaveBeenCalledWith({ orders: [{ _id: "o1" }] });
  });

  it("returns 500 on failure", async () => {
    Order.find.mockImplementation(() => {
      throw new Error("db down");
    });

    const req = { user: { id: "u1" } };
    const res = mockRes();

    await myOrders(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});
