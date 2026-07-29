import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Checkout from "../../pages/Checkout";
import { CartProvider } from "../../context/CartContext";
import { AuthProvider } from "../../context/AuthContext";
import api from "../../api/axios";

vi.mock("../../api/axios");

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(
    "pratmandu_cart",
    JSON.stringify([{ _id: "m1", name: "Veg Momo", price: 150, qty: 2 }])
  );
  vi.clearAllMocks();
  api.get.mockImplementation((url) => {
    if (url === "/auth/me") return Promise.resolve({ data: { user: null } });
    if (url === "/settings")
      return Promise.resolve({
        data: { settings: { deliveryFee: 30, freeDeliveryThreshold: 0, taxPercent: 0 } },
      });
    return Promise.resolve({ data: {} });
  });
});

function renderCheckout() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <CartProvider>
          <Checkout />
        </CartProvider>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("Checkout page order placement", () => {
  it("shows the order summary total including delivery fee", async () => {
    renderCheckout();

    expect(await screen.findByText("Rs. 330")).toBeInTheDocument();
  });

  it("requires delivery details before placing the order", async () => {
    renderCheckout();

    await screen.findByRole("button", { name: /place order/i });
    await userEvent.click(screen.getByRole("button", { name: /place order/i }));

    expect(
      await screen.findByText(/please fill fullname, phone and address/i)
    ).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it("submits the order with the checkout payload", async () => {
    api.post.mockResolvedValue({ data: { order: { _id: "o1" } } });
    renderCheckout();

    await userEvent.type(screen.getByPlaceholderText(/your name/i), "A");
    await userEvent.type(screen.getByPlaceholderText(/98xxxxxxxx/i), "9800000000");
    await userEvent.type(screen.getByPlaceholderText(/area, street, landmark/i), "Kathmandu");
    await userEvent.click(screen.getByRole("button", { name: /place order/i }));

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith(
        "/orders/checkout",
        expect.objectContaining({ items: [{ menuItemId: "m1", qty: 2 }] })
      )
    );
  });
});
