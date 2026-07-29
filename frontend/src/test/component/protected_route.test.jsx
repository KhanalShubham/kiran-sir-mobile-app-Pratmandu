import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "../../routes/ProtectedRoute";
import { AuthProvider } from "../../context/AuthContext";
import api from "../../api/axios";

vi.mock("../../api/axios");

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

function renderProtected() {
  return render(
    <MemoryRouter initialEntries={["/secret"]}>
      <AuthProvider>
        <Routes>
          <Route
            path="/secret"
            element={
              <ProtectedRoute>
                <div>Secret content</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>Login page</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("ProtectedRoute", () => {
  it("redirects to login when there is no user", async () => {
    api.get.mockResolvedValue({ data: { user: null } });
    renderProtected();

    expect(await screen.findByText("Login page")).toBeInTheDocument();
  });

  it("renders the protected content for a logged-in user", async () => {
    localStorage.setItem("token", "tok");
    api.get.mockResolvedValue({ data: { user: { fullname: "A", role: "user" } } });
    renderProtected();

    expect(await screen.findByText("Secret content")).toBeInTheDocument();
  });
});
