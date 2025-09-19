// hooks/createGame.js
import { supabase } from "../lib/supabaseClient";

export async function createGame({ fecha, hora, categoria, nombre_cancha, cancha_id, cantidad, posicion }) {
  try {
    // Usuario autenticado
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;
    if (!user) throw new Error("No hay usuario autenticado");

    // Obtener jugador asociado al usuario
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
        cancha_id,
        categoria,
        jugador_id: jugador.id,          // creador del partido
        estado: true,
        cantidad_max: Number(cantidad),
      }])
      .select();
    if (partidoError) throw partidoError;

    const partido = partidos[0];

    // Inscribir al creador con estado CONFIRMADO automáticamente
    const { error: inscError } = await supabase
      .from("inscripciones")
      .insert([{
        partido_id: partido.id,
        jugador_id: jugador.id,
        posicion,
        estado: 'confirmado'  // 🔥 El creador se confirma automáticamente
      }]);
    if (inscError) throw inscError;

    return partido;

  } catch (error) {
    console.error("Error creando partido:", error.message);
    throw error;
  }
}