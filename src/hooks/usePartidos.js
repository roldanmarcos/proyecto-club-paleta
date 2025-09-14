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

      let query = supabase
        .from('partidos')
        .select(`
          id,
          fecha,
          hora,
          nombre_cancha,
          jugador_id,
          categoria,
          cantidad_max,
          jugadores
        `)
        .order('fecha', { ascending: true })
        .order('hora', { ascending: true });

      if (!showAll && userId) {
        query = query.eq('jugador_id', userId);
      }

      const { data, error } = await query;

      if (error) throw error;

      const partidosFormateados = data.map(partido => ({
        id: partido.id,
        lugar: partido.nombre_cancha,
        hora: partido.hora.slice(0, 5),
        fecha: new Date(partido.fecha).toLocaleDateString('es-ES', {
          day: '2-digit',
          month: '2-digit',
          year: '2-digit'
        }),
        jugadores: {
          anotados: Array.isArray(partido.jugadores)
            ? partido.jugadores.length + 1
            : 0,
          total: partido.cantidad_max || 0,
        },
        creadorNombre: partido.jugador_id,
        categoria: partido.categoria,
        esPropio: partido.jugador_id === userId
      }));

      setPartidos(partidosFormateados);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching partidos:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartidos();
  }, [userId, showAll]);

  const refetch = () => {
    fetchPartidos();
  };

  return {
    partidos,
    loading,
    error,
    refetch
  };
};