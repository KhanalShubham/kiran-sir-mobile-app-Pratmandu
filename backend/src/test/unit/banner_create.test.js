import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Banner.js", () => {
  const create = vi.fn();
  return { default: { create }, Banner: { create } };
});

import Banner from "../../models/Banner.js";
import { createBanner } from "../../controllers/banner.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createBanner", () => {
  it("rejects an empty title", async () => {
    const req = { body: { title: "   " } };
    const res = mockRes();

    await createBanner(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("creates a banner with defaults applied", async () => {
    Banner.create.mockResolvedValue({ _id: "b1", title: "Sale" });
    const req = { body: { title: "Sale" } };
    const res = mockRes();

    await createBanner(req, res);

    expect(Banner.create).toHaveBeenCalledWith({
      title: "Sale",
      subtitle: "",
      image: "",
      ctaText: "",
      ctaLink: "",
      active: true,
      order: 0,
    });
    expect(res.status).toHaveBeenCalledWith(201);
  });
});
