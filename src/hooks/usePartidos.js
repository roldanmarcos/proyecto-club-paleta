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
				.from("partidos")
				.select(
					`
          id,
          fecha,
          hora,
          nombre_cancha,
          jugador_id,
          categoria,
          cantidad_max,
          inscripciones!inner(
            id,
            jugador_id,
            posicion,
            estado
          )
        `
				)
				.order("fecha", { ascending: true })
				.order("hora", { ascending: true });

			if (!showAll && userId) {
				query = query.eq("jugador_id", userId);
			}

			// También obtenemos los partidos sin inscripciones
			let queryPartidos = supabase
				.from("partidos")
				.select(
					`
          id,
          fecha,
          hora,
          nombre_cancha,
          jugador_id,
          categoria,
          cantidad_max
        `
				)
				.order("fecha", { ascending: true })
				.order("hora", { ascending: true });

			if (!showAll && userId) {
				queryPartidos = queryPartidos.eq("jugador_id", userId);
			}

			const { data: partidosData, error: partidosError } = await queryPartidos;
			if (partidosError) throw partidosError;

			// Ahora obtenemos las inscripciones por separado
			const partidosFormateados = await Promise.all(
				partidosData.map(async (partido) => {
					// Obtener inscripciones confirmadas para este partido
					const { data: inscripcionesConfirmadas, error: inscripcionesError } =
						await supabase
							.from("inscripciones")
							.select("jugador_id, posicion")
							.eq("partido_id", partido.id)
							.eq("estado", "confirmado");

					if (inscripcionesError) {
						console.error(
							"Error obteniendo inscripciones:",
							inscripcionesError
						);
					}

					// Calcular jugadores anotados (creador + confirmados)
					const jugadoresConfirmados = inscripcionesConfirmadas?.length || 0;
					const jugadoresAnotados = jugadoresConfirmados + 1; // +1 por el creador

					// Verificar si el usuario actual está confirmado
					const estaConfirmado =
						userId &&
						inscripcionesConfirmadas?.some(
							(inscripcion) => inscripcion.jugador_id === userId
						);

					// Obtener posiciones ocupadas (confirmadas)
					const posicionesOcupadas =
						inscripcionesConfirmadas?.map((i) => i.posicion) || [];

					// Definir todas las posiciones según la cantidad máxima
					const todasLasPosiciones =
						partido.cantidad_max === 5
							? [
									"saguero 1",
									"delantero 1",
									"saguero 2",
									"delantero 2",
									"medio",
							  ]
							: ["saguero 1", "delantero 1", "saguero 2", "delantero 2"];

					const posicionesDisponibles = todasLasPosiciones.filter(
						(pos) => !posicionesOcupadas.includes(pos)
					);

					return {
						id: partido.id,
						lugar: partido.nombre_cancha,
						nombre_cancha: partido.nombre_cancha,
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
						posicionesDisponibles: posicionesDisponibles,
						posicionesOcupadas: posicionesOcupadas,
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
	}, [userId, showAll]);

	const refetch = () => {
		fetchPartidos();
	};

	return {
		partidos,
		loading,
		error,
		refetch,
	};
}
