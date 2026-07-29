import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";

import Menu from "../../pages/Menu";
import Cart from "../../pages/Cart";
import { CartProvider } from "../../context/CartContext";
import { AuthProvider } from "../../context/AuthContext";
import api from "../../api/axios";

vi.mock("../../api/axios");

const restaurant = { _id: "r1", name: "Momo House", location: "Kathmandu", rating: 4.5 };
const menuItem = { _id: "m1", name: "Veg Momo", price: 150, category: "Momo", isAvailable: true };

function mockApiGet() {
  api.get.mockImplementation((url) => {
    if (url === "/restaurants") return Promise.resolve({ data: { restaurants: [restaurant] } });
    if (url === "/categories") return Promise.resolve({ data: { categories: [] } });
    if (url === "/menu") return Promise.resolve({ data: { menuItems: [menuItem] } });
    if (url.startsWith("/reviews")) return Promise.resolve({ data: { reviews: [], avgRating: 0 } });
    if (url === "/settings") return Promise.resolve({ data: { settings: {} } });
    return Promise.resolve({ data: {} });
  });
}

function renderWithProviders(children) {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>{children}</CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

describe("Menu to Cart integration flow", () => {
  it("adding a dish on the Menu page carries it through to the Cart page", async () => {
    mockApiGet();

    renderWithProviders(<Menu />);

    const addButton = await screen.findByRole("button", { name: /add to cart/i });
    await userEvent.click(addButton);

    await screen.findByText(/1 in cart/i);

    cleanup();

    renderWithProviders(<Cart />);

    expect(await screen.findByText("Veg Momo")).toBeInTheDocument();
    expect(screen.getAllByText(/rs\.\s*150/i).length).toBeGreaterThan(0);

    await waitFor(() => expect(api.get).toHaveBeenCalledWith("/restaurants"));
  });
});
