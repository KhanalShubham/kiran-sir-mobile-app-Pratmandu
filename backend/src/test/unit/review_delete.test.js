import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../models/Review.js", () => {
  const findById = vi.fn();
  return { default: { findById }, Review: { findById } };
});

import Review from "../../models/Review.js";
import { deleteReview } from "../../controllers/review.controller.js";

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("deleteReview", () => {
  it("returns 404 when the review doesn't exist", async () => {
    Review.findById.mockResolvedValue(null);
    const req = { params: { id: "missing" }, user: { id: "u1", role: "user" } };
    const res = mockRes();

    await deleteReview(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("blocks deleting someone else's review as a non-admin", async () => {
    Review.findById.mockResolvedValue({ userId: "u2" });
    const req = { params: { id: "rev1" }, user: { id: "u1", role: "user" } };
    const res = mockRes();

    await deleteReview(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
  });

  it("allows the review owner to delete it", async () => {
    const deleteOne = vi.fn().mockResolvedValue(undefined);
    Review.findById.mockResolvedValue({ userId: "u1", deleteOne });
    const req = { params: { id: "rev1" }, user: { id: "u1", role: "user" } };
    const res = mockRes();

    await deleteReview(req, res);

    expect(deleteOne).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ ok: true });
  });

  it("allows an admin to delete another user's review", async () => {
    const deleteOne = vi.fn().mockResolvedValue(undefined);
    Review.findById.mockResolvedValue({ userId: "u2", deleteOne });
    const req = { params: { id: "rev1" }, user: { id: "u1", role: "admin" } };
    const res = mockRes();

    await deleteReview(req, res);

    expect(deleteOne).toHaveBeenCalled();
  });
});
