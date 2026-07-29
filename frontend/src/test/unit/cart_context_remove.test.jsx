import React from "react";
import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { CartProvider, useCart } from "../../context/CartContext";

function wrapper({ children }) {
  return <CartProvider>{children}</CartProvider>;
}

describe("CartContext removeFromCart", () => {
  it("removes the item from the cart", () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    const p = { _id: "m3", name: "Dal Bhat", price: 200 };

    act(() => result.current.addToCart(p));
    expect(result.current.items.length).toBe(1);

    act(() => result.current.removeFromCart("m3"));
    expect(result.current.items.length).toBe(0);
  });
});
