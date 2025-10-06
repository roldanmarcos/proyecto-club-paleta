import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";

export function useDeterminedGames() {
  const [partidos, setPartidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPartidos = async () => {
      try {
        setLoading(true);
        setError(null);

        
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();
        if (userError) throw userError;
        if (!user) throw new Error("Usuario no logueado");

        
        const { data: canchero, error: cancheroError } = await supabase
          .from("cancheros")
          .select("id, nombre_cancha")
          .eq("user_id", user.id)
          .single();
        if (cancheroError) throw cancheroError;

        
        const { data: partidosData, error: partidosError } = await supabase
          .from("partidos")
          .select(`
            id,
            fecha,
            hora,
            categoria,
            estado,
            cantidad_max,
            jugador_id
          `)
          .eq("cancha_id", canchero.id);

        if (partidosError) throw partidosError;

        
        const idsCreadores = [
          ...new Set((partidosData || []).map((p) => p.jugador_id)),
        ];

        const { data: jugadoresData } = await supabase
          .from("jugadores")
          .select("id, nombre, apellido")
          .in("id", idsCreadores);

        const jugadoresMap = Object.fromEntries(
          (jugadoresData || []).map((j) => [j.id, `${j.nombre} ${j.apellido}`])
        );

      
        const idsPartidos = (partidosData || []).map((p) => p.id);
        const { data: inscripcionesData, error: inscripcionesError } =
          await supabase
            .from("inscripciones")
            .select("partido_id")
            .in("partido_id", idsPartidos)
            .eq("estado", "confirmado");

        if (inscripcionesError) throw inscripcionesError;

       
        const jugadoresPorPartido = inscripcionesData.reduce((acc, insc) => {
          acc[insc.partido_id] = (acc[insc.partido_id] || 0) + 1;
          return acc;
        }, {});

        
        const partidosConDatos = (partidosData || []).map((p) => {
          const [year, month, day] = (p.fecha || "").split("-");

          return {
            id: p.id,
            fecha: p.fecha ? `${day}/${month}` : "",
            hora: p.hora ? p.hora.slice(0, 5) : "",
            categoria: p.categoria,
            jugadores_confirmados: jugadoresPorPartido[p.id] || 0,
            jugadores_total: p.cantidad_max,
            nombre_creador: jugadoresMap[p.jugador_id] || "Desconocido",
          };
        });

        setPartidos(partidosConDatos);
      } catch (err) {
        console.error("Error en useDeterminedGames:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPartidos();
  }, []);

  return { partidos, loading, error, setPartidos };
}
