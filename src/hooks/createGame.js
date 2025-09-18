// hooks/createGame.js
import { supabase } from "../lib/supabaseClient";

export async function createGame({ fecha, hora, categoria, nombre_cancha, cancha_id, cantidad, posicion }) {
  try {
    // Usuario
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;
    if (!user) throw new Error("No hay usuario autenticado");

    // Jugador
    const { data: jugador, error: jugadorError } = await supabase
      .from("jugadores")
      .select("id")
      .eq("user_id", user.id)
      .single();
    if (jugadorError) throw jugadorError;

    // Crear partido
    const { data: partidos, error: partidoError } = await supabase
      .from("partidos")
      .insert([{
        fecha,
        hora,
        nombre_cancha,
        cancha_id,                       // <-- ahora lo guardamos
        categoria,
        jugador_id: jugador.id,          // creador
        estado: true,
        cantidad_max: Number(cantidad),  // asegurar número
      }])
      .select();
    if (partidoError) throw partidoError;

    const partido = partidos[0];

    // Reservar posición del creador (bloquea esa posición)
    const { error: inscError } = await supabase
      .from("inscripciones")
      .insert([{
        partido_id: partido.id,
        jugador_id: jugador.id,
        posicion
      }]);
    if (inscError) throw inscError;

    return partido;

  } catch (error) {
    console.error("Error creando partido:", error.message);
    throw error;
  }
}
