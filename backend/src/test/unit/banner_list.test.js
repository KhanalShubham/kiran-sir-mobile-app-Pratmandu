import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Banner.js", () => {
  const find = vi.fn();
  return { default: { find }, Banner: { find } };
});

import Banner from "../../models/Banner.js";
import { listActiveBanners, listAllBanners } from "../../controllers/banner.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("listActiveBanners", () => {
  it("only queries active banners", async () => {
    Banner.find.mockReturnValue({ sort: vi.fn().mockResolvedValue([{ title: "Sale" }]) });
    const res = mockRes();

    await listActiveBanners({}, res);

    expect(Banner.find).toHaveBeenCalledWith({ active: true });
    expect(res.json).toHaveBeenCalledWith({ banners: [{ title: "Sale" }] });
  });
});

describe("listAllBanners", () => {
  it("returns every banner regardless of active state", async () => {
    Banner.find.mockReturnValue({ sort: vi.fn().mockResolvedValue([{ title: "Sale" }, { title: "Old" }]) });
    const res = mockRes();

    await listAllBanners({}, res);

    expect(Banner.find).toHaveBeenCalledWith();
    expect(res.json).toHaveBeenCalledWith({ banners: [{ title: "Sale" }, { title: "Old" }] });
  });
});
