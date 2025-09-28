import "@testing-library/jest-dom";

// 🔹 Mock global de react-router-dom
const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom"); // conserva lo demás
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// 🔹 Mock global de supabase
vi.mock("../lib/supabaseClient", () => ({
  supabase: {
    auth: {
      signInWithPassword: vi.fn(),
      resetPasswordForEmail: vi.fn(),
    },
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn(),
    }),
  },
}));


export { mockNavigate };