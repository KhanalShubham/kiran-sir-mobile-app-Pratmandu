import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MyOrders from "../../pages/MyOrders";
import api from "../../api/axios";

vi.mock("../../api/axios");

beforeEach(() => {
  vi.clearAllMocks();
  api.get.mockResolvedValue({
    data: {
      orders: [
        {
          _id: "order000001",
          status: "pending",
          total: 330,
          createdAt: new Date().toISOString(),
          items: [{ menuItemId: { name: "Veg Momo", price: 150 }, qty: 2 }],
        },
      ],
    },
  });
});

describe("MyOrders page with orders", () => {
  it("renders the order status and total", async () => {
    render(
      <MemoryRouter>
        <MyOrders />
      </MemoryRouter>
    );

    expect(await screen.findByText("pending")).toBeInTheDocument();
    expect(screen.getByText("Rs. 330")).toBeInTheDocument();
    expect(screen.getByText(/veg momo/i)).toBeInTheDocument();
  });
});
