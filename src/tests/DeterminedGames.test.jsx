import { renderHook, waitFor } from "@testing-library/react";
import { useDeterminedGames } from "../hooks/useDeterminedGames";
import { supabase } from "../lib/supabaseClient";

vi.mock("../lib/supabaseClient", () => ({
  supabase: {
    auth: { getUser: vi.fn() },
    from: vi.fn(),
  },
}));

const mockFrom = (data = [], single = false) => ({
  select: vi.fn().mockReturnThis(),
  eq: vi.fn().mockReturnThis(),
  in: vi.fn().mockReturnThis(),
  single: vi.fn().mockResolvedValue(single ? { data, error: null } : { data: null, error: null }),
  then: (cb) => cb({ data, error: null }),
});

describe("useDeterminedGames simple", () => {
  afterEach(() => vi.clearAllMocks());

  test("error si no hay usuario logueado", async () => {
    supabase.auth.getUser.mockResolvedValue({ data: { user: null }, error: null });

    const { result } = renderHook(() => useDeterminedGames());

    await waitFor(() => {
      expect(result.current.error).toBe("Usuario no logueado");
      expect(result.current.loading).toBe(false);
    });
  });

  test("caso feliz con un partido", async () => {
    supabase.auth.getUser.mockResolvedValue({ data: { user: { id: "123" } }, error: null });

    supabase.from
      .mockReturnValueOnce(mockFrom({ id: "cancha1", nombre_cancha: "Cancha 1" }, true)) 
      .mockReturnValueOnce(mockFrom([{
        id: "p1",
        fecha: "2025-10-01",
        hora: "18:00",
        categoria: "A",
        cantidad_max: 10,
        jugador_id: "j1",
      }])) 
      .mockReturnValueOnce(mockFrom([{ id: "j1", nombre: "Juan", apellido: "Pérez" }])) 
      .mockReturnValueOnce(mockFrom([{ partido_id: "p1" }, { partido_id: "p1" }])); 

    const { result } = renderHook(() => useDeterminedGames());

    await waitFor(() => {
      expect(result.current.error).toBe(null);
      expect(result.current.loading).toBe(false);
      expect(result.current.partidos).toEqual([{
        id: "p1",
        fecha: "01/10",
        hora: "18:00",
        categoria: "A",
        jugadores_confirmados: 2,
        jugadores_total: 10,
        nombre_creador: "Juan Pérez",
      }]);
    });
  });
});
