import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { AuthProvider, useAuth } from "../../context/AuthContext";
import api from "../../api/axios";

vi.mock("../../api/axios");

function wrapper({ children }) {
  return <AuthProvider>{children}</AuthProvider>;
}

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

describe("AuthContext initial fetch", () => {
  it("starts with no user and stops loading when there is no token", async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.user).toBeNull();
    expect(api.get).not.toHaveBeenCalled();
  });

  it("fetches the current user when a token is already stored", async () => {
    localStorage.setItem("token", "existing-token");
    api.get.mockResolvedValue({ data: { user: { fullname: "A", role: "user" } } });

    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.user).toEqual({ fullname: "A", role: "user" });
  });

  it("clears an invalid token on a 401 from /auth/me", async () => {
    localStorage.setItem("token", "bad-token");
    api.get.mockRejectedValue({ response: { status: 401 } });

    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(localStorage.getItem("token")).toBeNull();
    expect(result.current.user).toBeNull();
  });
});
