import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Coupon.js", () => {
  const find = vi.fn();
  const findOne = vi.fn();
  const create = vi.fn();
  return { default: { find, findOne, create }, Coupon: { find, findOne, create } };
});

import Coupon from "../../models/Coupon.js";
import { listCoupons, createCoupon } from "../../controllers/coupon.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("listCoupons", () => {
  it("returns coupons sorted by newest", async () => {
    Coupon.find.mockReturnValue({ sort: vi.fn().mockResolvedValue([{ code: "SAVE10" }]) });
    const res = mockRes();

    await listCoupons({}, res);

    expect(res.json).toHaveBeenCalledWith({ coupons: [{ code: "SAVE10" }] });
  });
});

describe("createCoupon", () => {
  it("rejects missing required fields", async () => {
    const req = { body: { code: "SAVE10" } };
    const res = mockRes();

    await createCoupon(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("rejects an invalid type", async () => {
    const req = { body: { code: "SAVE10", type: "weird", value: 10 } };
    const res = mockRes();

    await createCoupon(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "type must be percent or flat" });
  });

  it("rejects a duplicate coupon code", async () => {
    Coupon.findOne.mockResolvedValue({ code: "SAVE10" });
    const req = { body: { code: "save10", type: "percent", value: 10 } };
    const res = mockRes();

    await createCoupon(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
  });

  it("creates a coupon with normalized code", async () => {
    Coupon.findOne.mockResolvedValue(null);
    Coupon.create.mockResolvedValue({ code: "SAVE10" });
    const req = { body: { code: "save10", type: "percent", value: 10 } };
    const res = mockRes();

    await createCoupon(req, res);

    expect(Coupon.create).toHaveBeenCalledWith(
      expect.objectContaining({ code: "SAVE10", active: true, minOrder: 0 })
    );
    expect(res.status).toHaveBeenCalledWith(201);
  });
});
