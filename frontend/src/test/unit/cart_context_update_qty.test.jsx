import React from "react";
import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { CartProvider, useCart } from "../../context/CartContext";

function wrapper({ children }) {
  return <CartProvider>{children}</CartProvider>;
}

describe("CartContext updateQty", () => {
  it("changes the quantity of an existing item", () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    const p = { _id: "m2", name: "Chowmein", price: 150 };

    act(() => result.current.addToCart(p));
    act(() => result.current.updateQty("m2", 4));

    expect(result.current.items[0].qty).toBe(4);
    expect(result.current.total).toBe(600);
  });

  it("ignores an invalid quantity", () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    const p = { _id: "m2", name: "Chowmein", price: 150 };

    act(() => result.current.addToCart(p));
    act(() => result.current.updateQty("m2", 0));

    expect(result.current.items[0].qty).toBe(1);
  });
});
