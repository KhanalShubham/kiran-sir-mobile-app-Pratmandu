import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import AdminRoute from "../../routes/AdminRoute";
import { AuthProvider } from "../../context/AuthContext";
import api from "../../api/axios";

vi.mock("../../api/axios");

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

function renderAdmin() {
  return render(
    <MemoryRouter initialEntries={["/admin"]}>
      <AuthProvider>
        <Routes>
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <div>Admin dashboard</div>
              </AdminRoute>
            }
          />
          <Route path="/" element={<div>Home page</div>} />
          <Route path="/login" element={<div>Login page</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("AdminRoute", () => {
  it("redirects a regular user to home", async () => {
    localStorage.setItem("token", "tok");
    api.get.mockResolvedValue({ data: { user: { fullname: "A", role: "user" } } });
    renderAdmin();

    expect(await screen.findByText("Home page")).toBeInTheDocument();
  });

  it("renders the admin content for an admin user", async () => {
    localStorage.setItem("token", "tok");
    api.get.mockResolvedValue({ data: { user: { fullname: "A", role: "admin" } } });
    renderAdmin();

    expect(await screen.findByText("Admin dashboard")).toBeInTheDocument();
  });
});
