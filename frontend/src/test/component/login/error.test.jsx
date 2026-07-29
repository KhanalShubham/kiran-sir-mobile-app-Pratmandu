import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import api from "../../../api/axios";
import { renderLogin } from "./helpers.jsx";

vi.mock("../../../api/axios");

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  api.get.mockResolvedValue({ data: { user: null } });
});

describe("Login page error handling", () => {
  it("shows an error message when login fails", async () => {
    api.post.mockRejectedValue({ response: { data: { message: "Invalid credentials" } } });

    renderLogin();

    await userEvent.type(screen.getByPlaceholderText(/example@gmail.com/i), "a@b.com");
    await userEvent.type(screen.getByPlaceholderText("••••••••"), "wrongpass1");
    await userEvent.click(screen.getByRole("button", { name: /^login$/i }));

    expect(await screen.findByText("Invalid credentials")).toBeInTheDocument();
  });
});
