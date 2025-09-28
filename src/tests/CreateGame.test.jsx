import { render, screen } from "@testing-library/react";
import CreateGame from "../components/CreateGame/CreateGame";
import * as getCanchasHook from "../hooks/getCanchas";

vi.mock("../hooks/getCanchas");

describe("CreateGame component", () => {
  beforeEach(() => {
    getCanchasHook.default = vi.fn(() => [
      { id: 1, nombre_cancha: "Cancha 1" },
      { id: 2, nombre_cancha: "Cancha 2" }
    ]);
  });

  test("Aparece el titulo Crear Partido", () => {
    render(<CreateGame />);
    expect(screen.getByText("Crear Partido")).toBeInTheDocument();
  });

  test("Aparecen los campos del formulario", () => {
    render(<CreateGame />);
    expect(screen.getByText("Fecha *")).toBeInTheDocument();
    expect(screen.getByText("Hora *")).toBeInTheDocument();
    expect(screen.getByText("Cancha *")).toBeInTheDocument();
    expect(screen.getByText("Categoría *")).toBeInTheDocument();
    expect(screen.getByText("Cantidad de Jugadores *")).toBeInTheDocument();
    expect(screen.getByText("Posición a jugar *")).toBeInTheDocument();
  });

  test("Aparecen el botón para crear la partida", () => {
    render(<CreateGame />);

    expect(screen.getByRole("button", { name : /Crear partido/i})).toBeInTheDocument();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });
});