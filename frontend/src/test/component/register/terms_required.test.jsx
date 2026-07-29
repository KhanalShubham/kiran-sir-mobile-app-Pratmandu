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

describe("Register page terms acceptance", () => {
  it("requires accepting the terms and conditions", async () => {
    renderRegister();
    await fillForm({});
    await userEvent.click(screen.getByRole("button", { name: /create account/i }));

    expect(await screen.findByText(/accept the terms/i)).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });
});
