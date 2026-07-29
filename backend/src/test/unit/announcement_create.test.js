import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Announcement.js", () => {
  const create = vi.fn();
  return { default: { create }, Announcement: { create } };
});

import Announcement from "../../models/Announcement.js";
import { createAnnouncement } from "../../controllers/announcement.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createAnnouncement", () => {
  it("rejects an empty message", async () => {
    const req = { body: { message: "   " } };
    const res = mockRes();

    await createAnnouncement(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("rejects an invalid type", async () => {
    const req = { body: { message: "Hello", type: "danger" } };
    const res = mockRes();

    await createAnnouncement(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "Invalid type" });
  });

  it("creates an announcement defaulting to type info and active true", async () => {
    Announcement.create.mockResolvedValue({ _id: "a1", message: "Hello" });
    const req = { body: { message: "Hello" } };
    const res = mockRes();

    await createAnnouncement(req, res);

    expect(Announcement.create).toHaveBeenCalledWith({
      message: "Hello",
      type: "info",
      active: true,
    });
    expect(res.status).toHaveBeenCalledWith(201);
  });
});
