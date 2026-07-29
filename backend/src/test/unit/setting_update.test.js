import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Setting.js", () => {
  const findOne = vi.fn();
  const create = vi.fn();
  return { default: { findOne, create }, Setting: { findOne, create } };
});

import Setting from "../../models/Setting.js";
import { updateSettings } from "../../controllers/setting.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("updateSettings", () => {
  it("updates the provided fields and clamps tax/fees to sane ranges", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const settings = { deliveryFee: 30, taxPercent: 0, save };
    Setting.findOne.mockResolvedValue(settings);

    const req = { body: { deliveryFee: -5, taxPercent: 150 } };
    const res = mockRes();

    await updateSettings(req, res);

    expect(settings.deliveryFee).toBe(0);
    expect(settings.taxPercent).toBe(100);
    expect(save).toHaveBeenCalled();
  });

  it("returns 400 when saving fails", async () => {
    Setting.findOne.mockResolvedValue({ save: vi.fn().mockRejectedValue(new Error("bad")) });
    const req = { body: { deliveryFee: 10 } };
    const res = mockRes();

    await updateSettings(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });
});
