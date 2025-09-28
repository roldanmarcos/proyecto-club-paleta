import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event"; 
import { supabase } from "../lib/supabaseClient";
import RegistroPage from "../../src/pages/RegistroPage";

describe("Register component", () => {
  test("Aparece el titulo Registro", () => {
    render(<RegistroPage />);
    
    expect(screen.getByText("Registro")).toBeInTheDocument();
  });

  test("Aparecen los botones Soy Jugador y Soy Canchero", () => {
    render(<RegistroPage />);

    expect(screen.getByRole("button", { name : /Soy Jugador/i})).toBeInTheDocument();
    expect(screen.getByRole("button", { name : /Soy Canchero/i})).toBeInTheDocument();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });
});