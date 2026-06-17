import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import StatCard from "./StatCard.jsx";

describe("StatCard", () => {
  it("renders label and value", () => {
    render(<StatCard label="Products" value="42" />);
    expect(screen.getByText("Products")).toBeInTheDocument();
    expect(screen.getByText("42")).toBeInTheDocument();
  });
});
