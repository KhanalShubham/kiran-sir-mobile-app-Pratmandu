import { describe, it, expect, vi } from "vitest";
import { notFound } from "../../middleware/error.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

describe("notFound middleware", () => {
  it("responds with 404 and the route in the message", () => {
    const req = { method: "GET", originalUrl: "/api/nope" };
    const res = mockRes();

    notFound(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: "Route not found: GET /api/nope" });
  });
});
