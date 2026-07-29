import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Announcement.js", () => {
  const find = vi.fn();
  return { default: { find }, Announcement: { find } };
});

import Announcement from "../../models/Announcement.js";
import {
  listActiveAnnouncements,
  listAllAnnouncements,
} from "../../controllers/announcement.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("listActiveAnnouncements", () => {
  it("only queries active announcements", async () => {
    Announcement.find.mockReturnValue({ sort: vi.fn().mockResolvedValue([{ message: "Sale!" }]) });
    const res = mockRes();

    await listActiveAnnouncements({}, res);

    expect(Announcement.find).toHaveBeenCalledWith({ active: true });
    expect(res.json).toHaveBeenCalledWith({ announcements: [{ message: "Sale!" }] });
  });
});

describe("listAllAnnouncements", () => {
  it("returns every announcement regardless of active state", async () => {
    Announcement.find.mockReturnValue({ sort: vi.fn().mockResolvedValue([{ message: "Sale!" }]) });
    const res = mockRes();

    await listAllAnnouncements({}, res);

    expect(Announcement.find).toHaveBeenCalledWith();
  });
});
