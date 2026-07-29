import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Order.js", () => {
  const aggregate = vi.fn();
  const countDocuments = vi.fn();
  const find = vi.fn();
  return {
    default: { aggregate, countDocuments, find },
    Order: { aggregate, countDocuments, find },
  };
});
vi.mock("../../models/MenuItem.js", () => {
  const countDocuments = vi.fn();
  return { default: { countDocuments }, MenuItem: { countDocuments } };
});
vi.mock("../../models/User.js", () => {
  const countDocuments = vi.fn();
  return { default: { countDocuments }, User: { countDocuments } };
});

import Order from "../../models/Order.js";
import MenuItem from "../../models/MenuItem.js";
import User from "../../models/User.js";
import { getStats } from "../../controllers/order.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();

  Order.aggregate.mockImplementation((pipeline) => {
    if (pipeline.some((s) => s.$group && "revenue" in s.$group)) {
      return Promise.resolve([{ revenue: 500, count: 3 }]);
    }
    if (pipeline.some((s) => s.$group && s.$group._id === "$status")) {
      return Promise.resolve([{ _id: "pending", count: 2 }]);
    }
    return Promise.resolve([]);
  });
  Order.countDocuments.mockResolvedValue(5);
  Order.find.mockReturnValue({
    sort: vi.fn().mockReturnValue({
      limit: vi.fn().mockReturnValue({ populate: vi.fn().mockResolvedValue([]) }),
    }),
  });
  MenuItem.countDocuments.mockResolvedValue(10);
  User.countDocuments.mockResolvedValue(20);
});

describe("getStats", () => {
  it("aggregates revenue, order counts, and status breakdown", async () => {
    const res = mockRes();

    await getStats({}, res);

    const payload = res.json.mock.calls[0][0];
    expect(payload.totalRevenue).toBe(500);
    expect(payload.totalUsers).toBe(20);
    expect(payload.totalMenuItems).toBe(10);
    expect(payload.ordersByStatus.pending).toBe(2);
  });

  it("returns 500 when an aggregation fails", async () => {
    Order.aggregate.mockRejectedValue(new Error("db down"));
    const res = mockRes();

    await getStats({}, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});
