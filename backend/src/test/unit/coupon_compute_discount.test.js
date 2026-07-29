import { describe, it, expect } from "vitest";
import { computeDiscount } from "../../controllers/coupon.controller.js";

describe("computeDiscount", () => {
  it("rejects an inactive coupon", async () => {
    const result = await computeDiscount({ active: false }, 100);
    expect(result).toEqual({ ok: false, message: "Coupon is inactive" });
  });

  it("rejects an expired coupon", async () => {
    const result = await computeDiscount(
      { active: true, expiresAt: "2000-01-01", minOrder: 0 },
      100
    );
    expect(result.ok).toBe(false);
    expect(result.message).toMatch(/expired/i);
  });

  it("rejects when subtotal is below minOrder", async () => {
    const result = await computeDiscount({ active: true, minOrder: 500 }, 100);
    expect(result.ok).toBe(false);
    expect(result.message).toMatch(/minimum order/i);
  });

  it("computes a percent discount", async () => {
    const result = await computeDiscount(
      { active: true, minOrder: 0, type: "percent", value: 10 },
      200
    );
    expect(result).toEqual({ ok: true, discount: 20 });
  });

  it("computes a flat discount capped at the subtotal", async () => {
    const result = await computeDiscount(
      { active: true, minOrder: 0, type: "flat", value: 500 },
      100
    );
    expect(result).toEqual({ ok: true, discount: 100 });
  });
});
