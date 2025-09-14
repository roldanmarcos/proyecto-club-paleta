import { supabase } from "../lib/supabaseClient";

export async function createGame({ fecha, hora, categoria, nombre_cancha, cantidad }) {
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;
    if (!user) throw new Error("No hay usuario autenticado");

    const { data: jugador, error: jugadorError } = await supabase
      .from("jugadores")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (jugadorError) throw jugadorError;

    const { data, error } = await supabase
      .from("partidos")
      .insert([
        {
          fecha,
          hora,
          nombre_cancha,
          categoria,
          jugador_id: jugador.id,
          estado: true,
          cantidad_max: cantidad,
        }
      ])
      .select();

    if (error) throw error;
    return data[0];

  } catch (error) {
    console.error("Error creando partido:", error.message);
    throw error;
  }
}