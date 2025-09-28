import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event"; 
import { supabase } from "../lib/supabaseClient";
import Login from "../components/Login/Login";

describe("Login component", () => {
  test("renderiza inputs y botón de login", () => {
    render(<Login />);
    
    expect(screen.getByPlaceholderText("Email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Contraseña")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Iniciar sesión/i })
    ).toBeInTheDocument();
  });

  test("estan los botones de de recuperar contraseña y registrarse", () => {
    render(<Login />);
    
    expect(screen.getByRole("button", { name : /Recuperar contraseña/i})).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Registrarse/i })).toBeInTheDocument();
  });

  test("muestra 'Iniciando...' en el botón al hacer login", async () => {
    supabase.auth.signInWithPassword.mockImplementation(() =>
      new Promise((resolve) =>
        setTimeout(
          () => resolve({ data: { user: { id: "123" } }, error: null }),
          100
        )
      )
    );

    render(<Login />);

    await userEvent.type(screen.getByPlaceholderText("Email"), "test@test.com");
    await userEvent.type(screen.getByPlaceholderText("Contraseña"), "123456");

    await userEvent.click(screen.getByRole("button", { name: /iniciar sesión/i }));

    expect(await await screen.findByText("Iniciando...")).toBeInTheDocument();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });
});