import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Banner.js", () => {
  const findById = vi.fn();
  return { default: { findById }, Banner: { findById } };
});

import Banner from "../../models/Banner.js";
import { updateBanner, deleteBanner } from "../../controllers/banner.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("updateBanner", () => {
  it("returns 404 when the banner doesn't exist", async () => {
    Banner.findById.mockResolvedValue(null);
    const req = { params: { id: "missing" }, body: {} };
    const res = mockRes();

    await updateBanner(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("updates the provided fields", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const banner = { title: "Old", active: true, order: 0, save };
    Banner.findById.mockResolvedValue(banner);

    const req = { params: { id: "b1" }, body: { title: "New", active: false, order: 2 } };
    const res = mockRes();

    await updateBanner(req, res);

    expect(banner.title).toBe("New");
    expect(banner.active).toBe(false);
    expect(banner.order).toBe(2);
    expect(save).toHaveBeenCalled();
  });
});

describe("deleteBanner", () => {
  it("returns 404 when the banner doesn't exist", async () => {
    Banner.findById.mockResolvedValue(null);
    const req = { params: { id: "missing" } };
    const res = mockRes();

    await deleteBanner(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("deletes an existing banner", async () => {
    const deleteOne = vi.fn().mockResolvedValue(undefined);
    Banner.findById.mockResolvedValue({ deleteOne });

    const req = { params: { id: "b1" } };
    const res = mockRes();

    await deleteBanner(req, res);

    expect(deleteOne).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ ok: true });
  });
});
