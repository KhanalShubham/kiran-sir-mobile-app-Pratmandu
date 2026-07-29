import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import api from "../../../api/axios";
import { renderRegister, fillForm } from "./helpers.jsx";

vi.mock("../../../api/axios");

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  api.get.mockResolvedValue({ data: { user: null } });
});

describe("Register page successful submission", () => {
  it("registers successfully and posts the expected payload", async () => {
    api.post.mockResolvedValue({ data: { message: "ok" } });
    renderRegister();

    await fillForm({});
    await userEvent.click(screen.getByLabelText(/i agree to the/i));
    await userEvent.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith("/auth/register", {
        fullname: "A",
        email: "a@b.com",
        password: "password1",
      })
    );
  });
});
