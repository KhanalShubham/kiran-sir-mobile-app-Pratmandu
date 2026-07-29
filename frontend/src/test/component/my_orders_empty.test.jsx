import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MyOrders from "../../pages/MyOrders";
import api from "../../api/axios";

vi.mock("../../api/axios");

beforeEach(() => {
  vi.clearAllMocks();
  api.get.mockResolvedValue({ data: { orders: [] } });
});

describe("MyOrders page with no orders", () => {
  it("shows an empty state with a link to the menu", async () => {
    render(
      <MemoryRouter>
        <MyOrders />
      </MemoryRouter>
    );

    expect(await screen.findByText(/no orders yet/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /browse menu/i })).toBeInTheDocument();
  });
});
