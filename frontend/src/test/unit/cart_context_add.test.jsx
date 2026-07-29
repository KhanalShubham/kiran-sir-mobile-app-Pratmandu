import React from "react";
import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { CartProvider, useCart } from "../../context/CartContext";

function wrapper({ children }) {
  return <CartProvider>{children}</CartProvider>;
}

describe("CartContext addToCart", () => {
  it("adds a new item and increments its qty when added again", () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    const p = { _id: "m1", name: "Momo", price: 120, image: "x.jpg" };

    act(() => result.current.addToCart(p));
    act(() => result.current.addToCart(p));

    expect(result.current.items.length).toBe(1);
    expect(result.current.items[0].qty).toBe(2);
    expect(result.current.count).toBe(2);
    expect(result.current.total).toBe(240);
  });
});
