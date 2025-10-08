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

        // 1️⃣ Obtener usuario logueado
        const { data: authData, error: userError } = await supabase.auth.getUser();
        if (userError) throw userError;
        const user = authData.user;

        if (!user) {
          throw new Error("Usuario no logueado");
        }
        console.log("Usuario logueado:", user);

        // 2️⃣ Obtener canchero asociado al usuario
        const { data: canchero, error: cancheroError } = await supabase
          .from("cancheros")
          .select("id, nombre_cancha")
          .eq("user_id", user.id)
          .maybeSingle(); // ✅ permite 0 o 1 registro

        if (cancheroError) throw cancheroError;
        console.log("Canchero encontrado:", canchero);

        if (!canchero) {
          console.warn("Usuario logueado no tiene canchero asociado. No se cargarán partidos.");
          setPartidos([]);
          setLoading(false);
          return;
        }

        // 3️⃣ Obtener partidos de la cancha del canchero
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
          .eq("cancha_id", canchero.id)
          .is("determinacion", null); // partidos por determinar;

        if (partidosError) throw partidosError;
        console.log("Partidos encontrados:", partidosData);

        // 4️⃣ Obtener datos de los creadores de partidos
        const idsCreadores = [
          ...new Set((partidosData || []).map((p) => p.jugador_id)),
        ];

        let jugadoresMap = {};
        if (idsCreadores.length > 0) {
          const { data: jugadoresData } = await supabase
            .from("jugadores")
            .select("id, nombre, apellido")
            .in("id", idsCreadores);

          jugadoresMap = Object.fromEntries(
            (jugadoresData || []).map((j) => [j.id, `${j.nombre} ${j.apellido}`])
          );
        }

        // 5️⃣ Obtener inscripciones confirmadas
        const idsPartidos = (partidosData || []).map((p) => p.id);
        let inscripcionesData = [];
        if (idsPartidos.length > 0) {
          const { data, error: inscripcionesError } = await supabase
            .from("inscripciones")
            .select("partido_id")
            .in("partido_id", idsPartidos)
            .eq("estado", "confirmado");

          if (inscripcionesError) throw inscripcionesError;
          inscripcionesData = data || [];
        }

        const jugadoresPorPartido = inscripcionesData.reduce((acc, insc) => {
          acc[insc.partido_id] = (acc[insc.partido_id] || 0) + 1;
          return acc;
        }, {});

        // 6️⃣ Mapear partidos con todos los datos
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
        setError(err.message || "Error desconocido");
        setPartidos([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPartidos();
  }, []);

  return { partidos, loading, error, setPartidos };
}
