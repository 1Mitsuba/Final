import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import App from "./App.jsx";

describe("Página de entrega", () => {
  it("muestra el recorrido principal del despliegue", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: /una entrega de código/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Prueba automática" })).toBeInTheDocument();
    expect(screen.getByText("imagen :main")).toBeInTheDocument();
  });
});