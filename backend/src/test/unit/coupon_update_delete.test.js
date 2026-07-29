import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Coupon.js", () => {
  const findById = vi.fn();
  return { default: { findById }, Coupon: { findById } };
});

import Coupon from "../../models/Coupon.js";
import { updateCoupon, deleteCoupon } from "../../controllers/coupon.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("updateCoupon", () => {
  it("returns 404 when the coupon doesn't exist", async () => {
    Coupon.findById.mockResolvedValue(null);
    const req = { params: { id: "x" }, body: {} };
    const res = mockRes();

    await updateCoupon(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("updates the provided fields", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const coupon = { code: "OLD", value: 5, save };
    Coupon.findById.mockResolvedValue(coupon);

    const req = { params: { id: "c1" }, body: { code: "new", value: 15 } };
    const res = mockRes();

    await updateCoupon(req, res);

    expect(coupon.code).toBe("NEW");
    expect(coupon.value).toBe(15);
    expect(save).toHaveBeenCalled();
  });
});

describe("deleteCoupon", () => {
  it("returns 404 when the coupon doesn't exist", async () => {
    Coupon.findById.mockResolvedValue(null);
    const req = { params: { id: "x" } };
    const res = mockRes();

    await deleteCoupon(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("deletes an existing coupon", async () => {
    const deleteOne = vi.fn().mockResolvedValue(undefined);
    Coupon.findById.mockResolvedValue({ deleteOne });

    const req = { params: { id: "c1" } };
    const res = mockRes();

    await deleteCoupon(req, res);

    expect(deleteOne).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ ok: true });
  });
});
