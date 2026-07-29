import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import api from "../../../api/axios";
import { renderRegister, fillForm } from "./helpers.jsx";

vi.mock("../../../api/axios");

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  api.get.mockResolvedValue({ data: { user: null } });
});

describe("Register page weak password validation", () => {
  it("rejects a password shorter than 6 characters", async () => {
    renderRegister();
    await fillForm({ password: "abc", confirm: "abc" });
    await userEvent.click(screen.getByLabelText(/i agree to the/i));
    await userEvent.click(screen.getByRole("button", { name: /create account/i }));

    expect(await screen.findByText(/at least 6 characters/i)).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });
});
