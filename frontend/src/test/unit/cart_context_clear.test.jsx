import React from "react";
import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { CartProvider, useCart } from "../../context/CartContext";

function wrapper({ children }) {
  return <CartProvider>{children}</CartProvider>;
}

describe("CartContext clearCart", () => {
  it("empties the cart", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => result.current.addToCart({ _id: "m9", price: 10 }));
    expect(result.current.items.length).toBe(1);

    act(() => result.current.clearCart());
    expect(result.current.items.length).toBe(0);
  });
});
