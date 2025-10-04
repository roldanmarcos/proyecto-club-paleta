import { renderHook, waitFor } from "@testing-library/react";
import { supabase } from "../lib/supabaseClient";
import DeterminedGames from "../components/DeterminedGames/DeterminedGames";
import { useDeterminedGames } from "../hooks/useDeterminedGames";

vi.mock("../lib/supabaseClient", () => ({
  supabase: {
    auth: {
      getUser: vi.fn(),
    },
    from: vi.fn(),
  },
}));

describe("useDeterminedGames", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  test("retorna error si no hay usuario logueado", async () => {
    supabase.auth.getUser.mockResolvedValue({
      data: { user: null },
      error: null,
    });

    const { result } = renderHook(() => useDeterminedGames());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe("Usuario no logueado");
    });
  });

  test("retorna error si falla obtener canchero", async () => {
    supabase.auth.getUser.mockResolvedValue({
      data: { user: { id: "123" } },
      error: null,
    });

    supabase.from.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({
        data: null,
        error: new Error("Error en canchero"),
      }),
    });

    const { result } = renderHook(() => useDeterminedGames());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe("Error en canchero");
    });
  });

  test("retorna partidos correctamente", async () => {
    supabase.auth.getUser.mockResolvedValue({
      data: { user: { id: "123" } },
      error: null,
    });

    supabase.from.mockReturnValueOnce({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({
        data: { id: "cancha1", nombre_cancha: "Cancha 1" },
        error: null,
      }),
    });

    supabase.from.mockReturnValueOnce({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: undefined,
      mockResolvedValue: undefined,
      then: (cb) =>
        cb({
          data: [
            {
              id: "p1",
              fecha: "2025-10-01",
              hora: "18:00",
              categoria: "A",
              cantidad_max: 10,
              jugadores: [{ id: 1 }, { id: 2 }],
            },
          ],
          error: null,
        }),
    });

    const { result } = renderHook(() => useDeterminedGames());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe(null);
      expect(result.current.partidos).toEqual([
        {
          id: "p1",
          fecha: "2025-10-01",
          hora: "18:00",
          categoria: "A",
          jugadores_confirmados: 2,
          jugadores_total: 10,
        },
      ]);
    });
  });
});
