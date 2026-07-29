import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Setting.js", () => {
  const findOne = vi.fn();
  const create = vi.fn();
  return { default: { findOne, create }, Setting: { findOne, create } };
});

import Setting from "../../models/Setting.js";
import { getSettings } from "../../controllers/setting.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("getSettings", () => {
  it("returns the existing settings document", async () => {
    Setting.findOne.mockResolvedValue({ deliveryFee: 30 });
    const res = mockRes();

    await getSettings({}, res);

    expect(res.json).toHaveBeenCalledWith({ settings: { deliveryFee: 30 } });
    expect(Setting.create).not.toHaveBeenCalled();
  });

  it("creates a default settings document when none exists", async () => {
    Setting.findOne.mockResolvedValue(null);
    Setting.create.mockResolvedValue({ deliveryFee: 0 });
    const res = mockRes();

    await getSettings({}, res);

    expect(Setting.create).toHaveBeenCalledWith({});
    expect(res.json).toHaveBeenCalledWith({ settings: { deliveryFee: 0 } });
  });
});
