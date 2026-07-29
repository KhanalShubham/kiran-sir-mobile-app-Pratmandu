import React from "react";
import { describe, it, expect } from "vitest";
import { renderHook } from "@testing-library/react";
import { CartProvider, useCart } from "../../context/CartContext";

function wrapper({ children }) {
  return <CartProvider>{children}</CartProvider>;
}

describe("CartContext initial state", () => {
  it("starts empty with zeroed totals", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    expect(result.current.items).toEqual([]);
    expect(result.current.count).toBe(0);
    expect(result.current.total).toBe(0);
  });
});
