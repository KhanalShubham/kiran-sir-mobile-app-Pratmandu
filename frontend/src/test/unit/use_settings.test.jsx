import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import useSettings from "../../hooks/useSettings";
import api from "../../api/axios";

vi.mock("../../api/axios");

beforeEach(() => {
  vi.clearAllMocks();
});

describe("useSettings", () => {
  it("starts in a loading state with default settings", async () => {
    api.get.mockResolvedValue({ data: { settings: {} } });
    const { result } = renderHook(() => useSettings());

    expect(result.current.loading).toBe(true);
    expect(result.current.settings).toEqual({
      deliveryFee: 30,
      freeDeliveryThreshold: 0,
      taxPercent: 0,
    });

    await waitFor(() => expect(result.current.loading).toBe(false));
  });

  it("merges fetched settings over the defaults", async () => {
    api.get.mockResolvedValue({ data: { settings: { deliveryFee: 50 } } });
    const { result } = renderHook(() => useSettings());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.settings).toEqual({
      deliveryFee: 50,
      freeDeliveryThreshold: 0,
      taxPercent: 0,
    });
  });

  it("falls back to defaults when the request fails", async () => {
    api.get.mockRejectedValue(new Error("network error"));
    const { result } = renderHook(() => useSettings());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.settings).toEqual({
      deliveryFee: 30,
      freeDeliveryThreshold: 0,
      taxPercent: 0,
    });
  });
});
