import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { CartProvider } from "../../context/CartContext";
import { AuthProvider } from "../../context/AuthContext";
import api from "../../api/axios";

vi.mock("../../api/axios");

async function renderNavbar(user) {
  if (user) {
    localStorage.setItem("token", "tok");
    api.get.mockResolvedValue({ data: { user } });
  } else {
    api.get.mockResolvedValue({ data: { user: null } });
  }

  const result = render(
    <MemoryRouter>
      <CartProvider>
        <AuthProvider>
          <Navbar />
        </AuthProvider>
      </CartProvider>
    </MemoryRouter>
  );

  if (user) {
    await screen.findByLabelText("Log out");
  }

  return result;
}

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

describe("Navbar", () => {
  it("shows a login link when no user is logged in", async () => {
    await renderNavbar(null);
    await waitFor(() => expect(screen.getByRole("link", { name: /log in/i })).toBeInTheDocument());
  });

  it("hides the dashboard link for a normal user", async () => {
    await renderNavbar({ fullname: "A", role: "user" });
    expect(screen.queryByLabelText("Dashboard")).not.toBeInTheDocument();
  });

  it("shows the dashboard link for an admin user", async () => {
    await renderNavbar({ fullname: "A", role: "admin" });
    expect(screen.getAllByLabelText("Dashboard").length).toBeGreaterThan(0);
  });

  it("does not show a cart count badge when the cart is empty", async () => {
    await renderNavbar(null);
    expect(screen.queryByText("1")).not.toBeInTheDocument();
  });

  it("toggles the mobile menu open and closed", async () => {
    await renderNavbar(null);

    const toggle = screen.getByLabelText(/open menu/i);
    await userEvent.click(toggle);

    expect(screen.getByLabelText(/close menu/i)).toBeInTheDocument();
  });
});
