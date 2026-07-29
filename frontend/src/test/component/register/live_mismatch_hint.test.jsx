import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import api from "../../../api/axios";
import { renderRegister } from "./helpers.jsx";

vi.mock("../../../api/axios");

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  api.get.mockResolvedValue({ data: { user: null } });
});

describe("Register page live mismatch hint", () => {
  it("shows a mismatch hint live as the confirm field changes", async () => {
    renderRegister();
    await userEvent.type(screen.getByPlaceholderText(/min 6 characters/i), "password1");
    await userEvent.type(screen.getByPlaceholderText(/re-enter your password/i), "nope");

    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
  });
});
