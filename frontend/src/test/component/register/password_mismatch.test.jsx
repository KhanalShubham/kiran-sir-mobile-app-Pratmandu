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

describe("Register page password mismatch validation", () => {
  it("rejects mismatched passwords on submit", async () => {
    renderRegister();
    await fillForm({ confirm: "different1" });
    await userEvent.click(screen.getByLabelText(/i agree to the/i));
    await userEvent.click(screen.getByRole("button", { name: /create account/i }));

    expect(await screen.findByText("Passwords do not match.")).toBeInTheDocument();
  });
});
