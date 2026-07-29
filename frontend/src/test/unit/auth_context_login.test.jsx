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

describe("AuthContext login", () => {
  it("stores the token and sets the user", async () => {
    api.get.mockResolvedValue({ data: { user: null } });
    api.post.mockResolvedValue({
      data: { token: "new-token", user: { fullname: "A", role: "user" } },
    });

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.login({ email: "a@b.com", password: "password1" });
    });

    expect(localStorage.getItem("token")).toBe("new-token");
    expect(result.current.user).toEqual({ fullname: "A", role: "user" });
  });
});
