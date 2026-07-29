import { describe, it, expect, vi } from "vitest";
import { adminOnly } from "../../middleware/auth.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

describe("adminOnly middleware", () => {
  it("blocks non-admin users with 403", () => {
    const req = { user: { role: "user" } };
    const res = mockRes();
    const next = vi.fn();

    adminOnly(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("allows admin users through", () => {
    const req = { user: { role: "admin" } };
    const res = mockRes();
    const next = vi.fn();

    adminOnly(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });
});
