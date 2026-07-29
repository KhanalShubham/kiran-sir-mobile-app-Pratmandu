import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Announcement.js", () => {
  const findById = vi.fn();
  return { default: { findById }, Announcement: { findById } };
});

import Announcement from "../../models/Announcement.js";
import {
  updateAnnouncement,
  deleteAnnouncement,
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

describe("updateAnnouncement", () => {
  it("returns 404 when the announcement doesn't exist", async () => {
    Announcement.findById.mockResolvedValue(null);
    const req = { params: { id: "missing" }, body: {} };
    const res = mockRes();

    await updateAnnouncement(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("updates the provided fields", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const announcement = { message: "Old", active: true, save };
    Announcement.findById.mockResolvedValue(announcement);

    const req = { params: { id: "a1" }, body: { message: "New", active: false } };
    const res = mockRes();

    await updateAnnouncement(req, res);

    expect(announcement.message).toBe("New");
    expect(announcement.active).toBe(false);
    expect(save).toHaveBeenCalled();
  });
});

describe("deleteAnnouncement", () => {
  it("returns 404 when the announcement doesn't exist", async () => {
    Announcement.findById.mockResolvedValue(null);
    const req = { params: { id: "missing" } };
    const res = mockRes();

    await deleteAnnouncement(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("deletes an existing announcement", async () => {
    const deleteOne = vi.fn().mockResolvedValue(undefined);
    Announcement.findById.mockResolvedValue({ deleteOne });

    const req = { params: { id: "a1" } };
    const res = mockRes();

    await deleteAnnouncement(req, res);

    expect(deleteOne).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ ok: true });
  });
});
