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
  single: vi
    .fn()
    .mockResolvedValue(
      single ? { data, error: null } : { data: null, error: null }
    ),
  then: (cb) => cb({ data, error: null }),
});

describe("useDeterminedGames simple", () => {
  afterEach(() => vi.clearAllMocks());

  test("error si no hay usuario logueado", async () => {
    supabase.auth.getUser.mockResolvedValue({
      data: { user: null },
      error: null,
    });

    const { result } = renderHook(() => useDeterminedGames());

    await waitFor(() => {
      expect(result.current.error).toBe("Usuario no logueado");
      expect(result.current.loading).toBe(false);
    });
  });
});
