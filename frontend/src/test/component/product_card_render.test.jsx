import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProductCard from "../../components/ProductCard";
import { CartProvider } from "../../context/CartContext";

function renderCard(item, onAdd) {
  return render(
    <CartProvider>
      <ProductCard item={item} onAdd={onAdd} />
    </CartProvider>
  );
}

describe("ProductCard", () => {
  it("renders nothing when no item is given", () => {
    const { container } = renderCard(null);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders the item's title and price", () => {
    renderCard({ _id: "m1", name: "Veg Momo", price: 150 });

    expect(screen.getByText("Veg Momo")).toBeInTheDocument();
    expect(screen.getByText("Rs. 150")).toBeInTheDocument();
  });

  it("renders the rating when present", () => {
    renderCard({ _id: "m1", name: "Veg Momo", price: 150, rating: 4.5 });
    expect(screen.getByText("★ 4.5")).toBeInTheDocument();
  });

  it("renders the description when present", () => {
    renderCard({ _id: "m1", name: "Veg Momo", price: 150, description: "Steamed dumplings" });
    expect(screen.getByText("Steamed dumplings")).toBeInTheDocument();
  });

  it("calls onAdd with the normalized payload when Add is clicked", async () => {
    const onAdd = vi.fn();
    renderCard({ _id: "m1", name: "Veg Momo", price: 150 }, onAdd);

    await userEvent.click(screen.getByRole("button", { name: /add/i }));

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd.mock.calls[0][0]).toMatchObject({ _id: "m1", name: "Veg Momo", price: 150 });
  });

  it("shows a fallback image placeholder when no image is set", () => {
    renderCard({ _id: "m1", name: "Veg Momo", price: 150 });
    expect(screen.getByText(/no image/i)).toBeInTheDocument();
  });
});
