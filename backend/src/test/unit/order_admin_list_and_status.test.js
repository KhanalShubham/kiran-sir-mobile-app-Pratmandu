import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Order.js", () => {
  const find = vi.fn();
  const findById = vi.fn();
  return { default: { find, findById }, Order: { find, findById } };
});

import Order from "../../models/Order.js";
import { listOrders, updateOrderStatus } from "../../controllers/order.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("listOrders", () => {
  it("filters by status when provided", async () => {
    const populate2 = vi.fn().mockResolvedValue([{ _id: "o1" }]);
    const populate1 = vi.fn().mockReturnValue({ populate: populate2 });
    const sort = vi.fn().mockReturnValue({ populate: populate1 });
    Order.find.mockReturnValue({ sort });

    const req = { query: { status: "pending" } };
    const res = mockRes();

    await listOrders(req, res);

    expect(Order.find).toHaveBeenCalledWith({ status: "pending" });
  });
});

describe("updateOrderStatus", () => {
  it("rejects an invalid status", async () => {
    const req = { params: { id: "o1" }, body: { status: "bogus" } };
    const res = mockRes();

    await updateOrderStatus(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("returns 404 when the order doesn't exist", async () => {
    Order.findById.mockResolvedValue(null);
    const req = { params: { id: "missing" }, body: { status: "paid" } };
    const res = mockRes();

    await updateOrderStatus(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("updates the order status", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const order = { status: "pending", save };
    Order.findById.mockResolvedValue(order);

    const req = { params: { id: "o1" }, body: { status: "paid" } };
    const res = mockRes();

    await updateOrderStatus(req, res);

    expect(order.status).toBe("paid");
    expect(save).toHaveBeenCalled();
  });
});
