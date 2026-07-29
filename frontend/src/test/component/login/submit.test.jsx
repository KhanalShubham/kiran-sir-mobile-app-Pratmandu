import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import api from "../../../api/axios";
import { renderLogin } from "./helpers.jsx";

vi.mock("../../../api/axios");

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  api.get.mockResolvedValue({ data: { user: null } });
});

describe("Login page submission", () => {
  it("submits credentials and calls the login endpoint on success", async () => {
    api.post.mockResolvedValue({
      data: { token: "tok", user: { fullname: "A", role: "user" } },
    });

    renderLogin();

    await userEvent.type(screen.getByPlaceholderText(/example@gmail.com/i), "a@b.com");
    await userEvent.type(screen.getByPlaceholderText("••••••••"), "password1");
    await userEvent.click(screen.getByRole("button", { name: /^login$/i }));

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith("/auth/login", {
        email: "a@b.com",
        password: "password1",
      })
    );
  });
});
