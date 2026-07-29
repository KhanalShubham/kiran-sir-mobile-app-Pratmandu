import { describe, it, expect, vi } from "vitest";
import { errorHandler } from "../../middleware/error.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

describe("errorHandler middleware", () => {
  it("defaults to 500 with a generic message when the error has none", () => {
    const res = mockRes();

    errorHandler({}, {}, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ message: "Internal server error" });
  });

  it("uses the error's own status and message when present", () => {
    const res = mockRes();

    errorHandler({ status: 400, message: "Bad input" }, {}, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "Bad input" });
  });
});
