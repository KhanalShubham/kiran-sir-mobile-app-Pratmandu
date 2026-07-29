import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AnnouncementBar from "../../components/AnnouncementBar";
import api from "../../api/axios";

vi.mock("../../api/axios");

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

describe("AnnouncementBar", () => {
  it("renders nothing when there are no announcements", async () => {
    api.get.mockResolvedValue({ data: { announcements: [] } });

    const { container } = render(<AnnouncementBar />);

    await waitFor(() => expect(api.get).toHaveBeenCalledWith("/announcements"));
    expect(container).toBeEmptyDOMElement();
  });

  it("renders nothing when the request fails", async () => {
    api.get.mockRejectedValue(new Error("network error"));

    const { container } = render(<AnnouncementBar />);

    await waitFor(() => expect(api.get).toHaveBeenCalled());
    expect(container).toBeEmptyDOMElement();
  });

  it("shows an announcement message", async () => {
    api.get.mockResolvedValue({
      data: { announcements: [{ _id: "a1", type: "info", message: "Free delivery today!" }] },
    });

    render(<AnnouncementBar />);

    expect(await screen.findByText("Free delivery today!")).toBeInTheDocument();
  });

  it("dismisses an announcement and remembers it in localStorage", async () => {
    api.get.mockResolvedValue({
      data: { announcements: [{ _id: "a1", type: "info", message: "Free delivery today!" }] },
    });

    render(<AnnouncementBar />);

    await screen.findByText("Free delivery today!");
    await userEvent.click(screen.getByLabelText(/dismiss announcement/i));

    expect(screen.queryByText("Free delivery today!")).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("dismissed_announcements"))).toContain("a1");
  });

  it("does not re-show an announcement already dismissed in a previous session", async () => {
    localStorage.setItem("dismissed_announcements", JSON.stringify(["a1"]));
    api.get.mockResolvedValue({
      data: { announcements: [{ _id: "a1", type: "info", message: "Free delivery today!" }] },
    });

    const { container } = render(<AnnouncementBar />);

    await waitFor(() => expect(api.get).toHaveBeenCalled());
    expect(container).toBeEmptyDOMElement();
  });
});
