import { useState, useCallback } from "react";
import { supabase } from "../lib/supabaseClient";

export function useInscripciones() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Enviar solicitud de inscripción
  const enviarSolicitud = async ({ partidoId, posicion }) => {
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      // Obtener el jugador actual
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!user) throw new Error("No hay usuario autenticado");

      const { data: jugador, error: jugadorError } = await supabase
        .from("jugadores")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (jugadorError) throw jugadorError;

      // Crear la inscripción
      const { error: insertError } = await supabase
        .from("inscripciones")
        .insert([
          {
            partido_id: partidoId,
            jugador_id: jugador.id,
            posicion: posicion,
            estado: "pendiente",
          },
        ]);

      if (insertError) {
        // Manejar errores específicos de constraints
        if (insertError.code === "23505") {
          if (
            insertError.constraint === "inscripciones_partido_id_jugador_id_key"
          ) {
            throw new Error("Ya tienes una solicitud para este partido");
          } else if (
            insertError.constraint === "inscripciones_partido_id_posicion_key"
          ) {
            throw new Error("Esta posición ya fue solicitada por otro jugador");
          }
        }
        throw insertError;
      }

      setSuccess(true);
      return { success: true };
    } catch (error) {
      const errorMessage =
				error.message.includes("Ya tienes una solicitud") ||
				error.message.includes("Esta posición ya fue solicitada")
				  ? error.message
				  : "Ocurrió un error al unirte al partido. Intenta de nuevo más tarde.";

      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  // Verificar si el jugador tiene solicitud pendiente para un partido
  const verificarSolicitudPendiente = useCallback(async (partidoId) => {
    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError || !user) return false;

      const { data: jugador, error: jugadorError } = await supabase
        .from("jugadores")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (jugadorError) return false;

      const { data: inscripcion, error: inscripcionError } = await supabase
        .from("inscripciones")
        .select("id")
        .eq("partido_id", partidoId)
        .eq("jugador_id", jugador.id)
        .eq("estado", "pendiente")
        .single();

      if (inscripcionError && inscripcionError.code !== "PGRST116") {
        return false;
      }

      return !!inscripcion;
    } catch (error) {
      console.error("Error verificando solicitud pendiente:", error);
      return false;
    }
  }, []);

  // Verificar si el jugador está confirmado en un partido
  const verificarJugadorConfirmado = useCallback(async (partidoId) => {
    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError || !user) return false;

      const { data: jugador, error: jugadorError } = await supabase
        .from("jugadores")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (jugadorError) return false;

      const { data: inscripcion, error: inscripcionError } = await supabase
        .from("inscripciones")
        .select("id")
        .eq("partido_id", partidoId)
        .eq("jugador_id", jugador.id)
        .eq("estado", "confirmado")
        .single();

      if (inscripcionError && inscripcionError.code !== "PGRST116") {
        return false;
      }

      return !!inscripcion;
    } catch (error) {
      console.error("Error verificando jugador confirmado:", error);
      return false;
    }
  }, []);

  // Obtener posiciones disponibles para un partido
  const obtenerPosicionesDisponibles = useCallback(
    async (partidoId, cantidadMax) => {
      try {
        // Obtener todas las posiciones ya solicitadas o confirmadas
        const { data: inscripciones, error } = await supabase
          .from("inscripciones")
          .select("posicion")
          .eq("partido_id", partidoId)
          .in("estado", ["confirmado"]);

        if (error) throw error;

        const posicionesOcupadas = inscripciones.map((i) => i.posicion);

        // Definir todas las posiciones posibles según la cantidad
        const todasLasPosiciones =
					cantidadMax === 5
					  ? ["Saguero 1", "Delantero 1", "Saguero 2", "Delantero 2", "Medio"]
					  : ["Saguero 1", "Delantero 1", "Saguero 2", "Delantero 2"];

        return todasLasPosiciones.filter(
          (pos) => !posicionesOcupadas.includes(pos)
        );
      } catch (error) {
        console.error("Error obteniendo posiciones disponibles:", error);
        return [];
      }
    },
    []
  );

  return {
    enviarSolicitud,
    verificarSolicitudPendiente,
    verificarJugadorConfirmado,
    obtenerPosicionesDisponibles,
    loading,
    error,
    success,
  };
}
