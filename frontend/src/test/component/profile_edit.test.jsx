import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Profile from "../../pages/Profile";
import { AuthProvider } from "../../context/AuthContext";
import api from "../../api/axios";

vi.mock("../../api/axios");

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  api.get.mockImplementation((url) => {
    if (url === "/auth/me")
      return Promise.resolve({ data: { user: { fullname: "Ram", email: "ram@b.com", role: "user" } } });
    if (url === "/orders/mine") return Promise.resolve({ data: { orders: [] } });
    return Promise.resolve({ data: {} });
  });
  api.patch = vi.fn().mockResolvedValue({ data: { user: { fullname: "Shyam" } } });
});

describe("Profile page editing", () => {
  it("saves updated account details", async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <Profile />
        </AuthProvider>
      </MemoryRouter>
    );

    await screen.findAllByText("Ram");
    await userEvent.click(screen.getByRole("button", { name: /edit/i }));

    const fullnameInput = screen.getByDisplayValue("Ram");
    await userEvent.clear(fullnameInput);
    await userEvent.type(fullnameInput, "Shyam");
    await userEvent.click(screen.getByRole("button", { name: /save changes/i }));

    await waitFor(() =>
      expect(api.patch).toHaveBeenCalledWith(
        "/auth/me",
        expect.objectContaining({ fullname: "Shyam" })
      )
    );
  });
});
