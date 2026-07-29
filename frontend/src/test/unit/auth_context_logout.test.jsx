import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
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

describe("AuthContext logout", () => {
  it("removes the token and clears the user", async () => {
    localStorage.setItem("token", "existing-token");
    api.get.mockResolvedValue({ data: { user: { fullname: "A" } } });

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.user).toEqual({ fullname: "A" }));

    act(() => result.current.logout());

    expect(localStorage.getItem("token")).toBeNull();
    expect(result.current.user).toBeNull();
  });
});
