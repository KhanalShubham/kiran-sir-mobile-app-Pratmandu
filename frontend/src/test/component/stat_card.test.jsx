import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ShoppingBag } from "lucide-react";
import StatCard from "../../components/dashboard/StatCard";

describe("StatCard", () => {
  it("renders the label and value", () => {
    render(<StatCard icon={ShoppingBag} label="Total orders" value={42} />);

    expect(screen.getByText("Total orders")).toBeInTheDocument();
    expect(screen.getByText("42")).toBeInTheDocument();
  });
});
