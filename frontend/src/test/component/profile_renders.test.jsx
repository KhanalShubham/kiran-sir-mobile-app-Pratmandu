import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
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
    if (url === "/orders/mine")
      return Promise.resolve({ data: { orders: [{ total: 500 }, { total: 300 }] } });
    return Promise.resolve({ data: {} });
  });
});

describe("Profile page", () => {
  it("renders the user's name, email, and order stats", async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <Profile />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findAllByText("Ram")).not.toHaveLength(0);
    expect(screen.getAllByText("ram@b.com").length).toBeGreaterThan(0);
    expect(await screen.findByText("2")).toBeInTheDocument();
  });
});
