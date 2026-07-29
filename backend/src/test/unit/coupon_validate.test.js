import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Coupon.js", () => {
  const findOne = vi.fn();
  return { default: { findOne }, Coupon: { findOne } };
});

import Coupon from "../../models/Coupon.js";
import { validateCoupon } from "../../controllers/coupon.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("validateCoupon", () => {
  it("rejects a missing code/subtotal", async () => {
    const req = { body: { code: "SAVE10" } };
    const res = mockRes();

    await validateCoupon(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("rejects an unknown coupon code", async () => {
    Coupon.findOne.mockResolvedValue(null);
    const req = { body: { code: "NOPE", subtotal: 100 } };
    const res = mockRes();

    await validateCoupon(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("returns the discount for a valid coupon", async () => {
    Coupon.findOne.mockResolvedValue({
      active: true,
      minOrder: 0,
      type: "percent",
      value: 10,
      code: "SAVE10",
    });
    const req = { body: { code: "save10", subtotal: 200 } };
    const res = mockRes();

    await validateCoupon(req, res);

    expect(res.json).toHaveBeenCalledWith({
      discount: 20,
      code: "SAVE10",
      type: "percent",
      value: 10,
    });
  });
});
