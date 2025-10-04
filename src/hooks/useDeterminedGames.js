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

        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError) throw userError;
        if (!user) throw new Error("Usuario no logueado");

        const { data: canchero, error: cancheroError } = await supabase
          .from("cancheros")
          .select("id, nombre_cancha")
          .eq("user_id", user.id)
          .single();
        if (cancheroError) throw cancheroError;

        // 1️⃣ Traer partidos
        const { data: partidosData, error: partidosError } = await supabase
          .from("partidos")
          .select(`
            id,
            fecha,
            hora,
            categoria,
            estado,
            cantidad_max,
            jugadores,
            jugador_id
          `)
          .eq("cancha_id", canchero.id);
        if (partidosError) throw partidosError;

        // 2️⃣ Traer los nombres y apellidos de los creadores
        const idsCreadores = [...new Set((partidosData || []).map(p => p.jugador_id))];
        const { data: jugadoresData } = await supabase
          .from("jugadores")
          .select("id, nombre, apellido")
          .in("id", idsCreadores);

        const jugadoresMap = Object.fromEntries(
          (jugadoresData || []).map(j => [j.id, `${j.nombre} ${j.apellido}`])
        );

        // 3️⃣ Mapear datos para la vista
               const partidosConDatos = (partidosData || []).map(p => ({
          id: p.id,
          fecha: p.fecha
            ? new Date(p.fecha).toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit" })
            : "",
          hora: p.hora ? p.hora.slice(0, 5) : "",
          categoria: p.categoria,
          jugadores_confirmados: Array.isArray(p.jugadores) ? p.jugadores.length : 0,
          jugadores_total: p.cantidad_max,
          nombre_creador: jugadoresMap[p.jugador_id] || "Desconocido"
}));


        setPartidos(partidosConDatos);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPartidos();
  }, []);

  return { partidos, loading, error, setPartidos };
}
