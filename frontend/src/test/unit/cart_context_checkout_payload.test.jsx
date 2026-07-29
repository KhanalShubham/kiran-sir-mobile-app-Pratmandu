import React from "react";
import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { CartProvider, useCart } from "../../context/CartContext";

function wrapper({ children }) {
  return <CartProvider>{children}</CartProvider>;
}

describe("CartContext toCheckoutPayload", () => {
  it("returns items in the menuItemId/qty format", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => result.current.addToCart({ _id: "m1", price: 100 }));
    act(() => result.current.addToCart({ _id: "m2", price: 50 }));
    act(() => result.current.addToCart({ _id: "m2", price: 50 }));

    const payload = result.current.toCheckoutPayload();

    expect(Array.isArray(payload.items)).toBe(true);
    for (const it of payload.items) {
      expect(it).toHaveProperty("menuItemId");
      expect(typeof it.qty).toBe("number");
    }

    const m2 = payload.items.find((x) => x.menuItemId === "m2");
    expect(m2.qty).toBe(2);
  });
});
