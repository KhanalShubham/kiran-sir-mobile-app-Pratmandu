import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";
import api from "../../../api/axios";
import { renderLogin } from "./helpers.jsx";

vi.mock("../../../api/axios");

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  api.get.mockResolvedValue({ data: { user: null } });
});

describe("Login page rendering", () => {
  it("renders the login form", () => {
    renderLogin();

    expect(screen.getByText("Login", { selector: ".authCard__title" })).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/example@gmail.com/i)).toBeInTheDocument();
  });
});
