import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";

export function usePartidos(userId = null, showAll = false) {
  const [partidos, setPartidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPartidos = async () => {
    try {
      setLoading(true);
      setError(null);

      // 1) Traer partidos (sin inscripciones)
      let queryPartidos = supabase
        .from("partidos")
        .select(`
          id,
          fecha,
          hora,
          nombre_cancha,
          jugador_id,
          categoria,
          cantidad_max
        `)
        .order("fecha", { ascending: true })
        .order("hora", { ascending: true });

      if (!showAll && userId) {
        queryPartidos = queryPartidos.eq("jugador_id", userId);
      }

      const { data: partidosData, error: partidosError } = await queryPartidos;
      if (partidosError) throw partidosError;

      // 2) Traer direcciones de canchas en un solo viaje
      const nombresUnicos = [
        ...new Set(
          (partidosData || [])
            .map((p) => p.nombre_cancha)
            .filter(Boolean)
        ),
      ];

      let direccionByCancha = {};
      if (nombresUnicos.length > 0) {
        const { data: cancherosData, error: cancherosError } = await supabase
          .from("cancheros")
          .select("nombre_cancha, direccion")
          .in("nombre_cancha", nombresUnicos);

        if (cancherosError) {
          console.error("Error obteniendo cancheros:", cancherosError);
        } else {
          direccionByCancha = Object.fromEntries(
            (cancherosData || []).map((c) => [c.nombre_cancha, c.direccion])
          );
        }
      }

      // 3) Para cada partido, traer inscripciones confirmadas y armar objeto final
      const partidosFormateados = await Promise.all(
        (partidosData || []).map(async (partido) => {
          const { data: inscripcionesConfirmadas, error: inscripcionesError } =
            await supabase
              .from("inscripciones")
              .select("jugador_id, posicion")
              .eq("partido_id", partido.id)
              .eq("estado", "confirmado");

          if (inscripcionesError) {
            console.error("Error obteniendo inscripciones:", inscripcionesError);
          }

          const jugadoresConfirmados = inscripcionesConfirmadas?.length || 0;
          const jugadoresAnotados = jugadoresConfirmados + 1; // +1 por el creador

          const estaConfirmado =
            userId &&
            inscripcionesConfirmadas?.some(
              (inscripcion) => inscripcion.jugador_id === userId
            );

          const posicionesOcupadas =
            inscripcionesConfirmadas?.map((i) => i.posicion) || [];

          const todasLasPosiciones =
            partido.cantidad_max === 5
              ? ["saguero 1", "delantero 1", "saguero 2", "delantero 2", "medio"]
              : ["saguero 1", "delantero 1", "saguero 2", "delantero 2"];

          const posicionesDisponibles = todasLasPosiciones.filter(
            (pos) => !posicionesOcupadas.includes(pos)
          );

          return {
            id: partido.id,
            lugar: partido.nombre_cancha,
            nombre_cancha: partido.nombre_cancha,
            direccion: direccionByCancha[partido.nombre_cancha] || "Dirección no disponible",
            hora: partido.hora ? partido.hora.slice(0, 5) : "",
            fecha: new Date(partido.fecha).toLocaleDateString("es-ES", {
              day: "2-digit",
              month: "2-digit",
              year: "2-digit",
            }),
            fechaCompleta: partido.fecha,
            horaCompleta: partido.hora,
            jugadores: {
              anotados: jugadoresAnotados,
              total: partido.cantidad_max || 0,
            },
            creadorId: partido.jugador_id,
            categoria: partido.categoria,
            esPropio: partido.jugador_id === userId,
            estaConfirmado: estaConfirmado,
            posicionesDisponibles,
            posicionesOcupadas,
            inscripcionesConfirmadas: inscripcionesConfirmadas || [],
          };
        })
      );

      setPartidos(partidosFormateados);
    } catch (err) {
      setError(err.message);
      console.error("Error fetching partidos:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartidos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, showAll]);

  const refetch = () => {
    fetchPartidos();
  };

  return { partidos, loading, error, refetch };
}
