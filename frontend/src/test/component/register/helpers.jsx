import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Register from "../../../pages/Register";
import { AuthProvider } from "../../../context/AuthContext";

export function renderRegister() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <Register />
      </AuthProvider>
    </MemoryRouter>
  );
}

export async function fillForm({
  fullname = "A",
  email = "a@b.com",
  password = "password1",
  confirm = password,
}) {
  await userEvent.type(screen.getByPlaceholderText(/your name/i), fullname);
  await userEvent.type(screen.getByPlaceholderText(/example@gmail.com/i), email);
  await userEvent.type(screen.getByPlaceholderText(/min 6 characters/i), password);
  await userEvent.type(screen.getByPlaceholderText(/re-enter your password/i), confirm);
}
