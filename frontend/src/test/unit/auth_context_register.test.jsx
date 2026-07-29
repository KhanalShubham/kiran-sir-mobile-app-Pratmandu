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

describe("AuthContext register", () => {
  it("posts the form and returns the response data without logging in", async () => {
    api.get.mockResolvedValue({ data: { user: null } });
    api.post.mockResolvedValue({ data: { message: "ok" } });

    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    let response;
    await act(async () => {
      response = await result.current.register({
        fullname: "A",
        email: "a@b.com",
        password: "password1",
      });
    });

    expect(api.post).toHaveBeenCalledWith("/auth/register", {
      fullname: "A",
      email: "a@b.com",
      password: "password1",
    });
    expect(response).toEqual({ message: "ok" });
  });
});
