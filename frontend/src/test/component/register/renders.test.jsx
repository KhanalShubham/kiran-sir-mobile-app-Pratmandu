import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";
import api from "../../../api/axios";
import { renderRegister } from "./helpers.jsx";

vi.mock("../../../api/axios");

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  api.get.mockResolvedValue({ data: { user: null } });
});

describe("Register page rendering", () => {
  it("renders the registration form", () => {
    renderRegister();
    expect(screen.getByText("Create account", { selector: ".authCard__title" })).toBeInTheDocument();
  });
});
