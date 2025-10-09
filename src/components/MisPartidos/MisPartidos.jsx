import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from "../../lib/supabaseClient";
import ModalResultado from './ModalResultado';
import './MisPartidos.css'; // Reutilizamos el CSS anterior

// --- Sugerencia de Hooks (siguiendo tu patrón) ---
// Podrías crear un archivo /hooks/usePartidos.js que contenga:
// export const getPartidosPendientes = async (cancheroId) => { ... }
// export const updateResultadoPartido = async (partidoId, resultados) => { ... }
// ----------------------------------------------------

const MisPartidos = () => {
  const [partidos, setPartidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPartido, setSelectedPartido] = useState(null);

  const fetchPartidos = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuario no autenticado");

      // Asumo una tabla 'cancheros' que relaciona user.id con cancha_id
      const { data: cancheroData, error: cancheroError } = await supabase
        .from("cancheros")
        .select('id')
        .eq('user_id', user.id)
        .single();
      
      if (cancheroError || !cancheroData) throw new Error("No se pudo verificar la cancha del canchero.");

      const { data, error: partidosError } = await supabase
        .from("partidos")
        .select('*')
        .eq('cancha_id', cancheroData.id)
        .is('resultado_equipo1', null)
        .lt('fecha', new Date().toISOString());

      if (partidosError) throw partidosError;
      
      setPartidos(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPartidos();
  }, [fetchPartidos]);

  const handleOpenModal = (partido) => {
    setSelectedPartido(partido);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedPartido(null);
  };

  const onResultadoGuardado = () => {
    // Cerramos el modal y recargamos la lista para que se actualice.
    // Opcionalmente, podrías solo quitar el partido del estado localmente como antes.
    handleCloseModal();
    fetchPartidos(); 
  };

  if (loading) return <div className="loading-container">Cargando partidos...</div>;
  
  return (
    <div className="mis-partidos-container">
      <h1>Mis Partidos Pendientes</h1>

      {error && <div className="error-message main-error">{error}</div>}
      
      {!loading && partidos.length === 0 && !error &&(
        <p>No tenés partidos finalizados pendientes de resultado.</p>
      )}

      <div className="lista-partidos">
        {partidos.map((partido) => (
          <div key={partido.id} className="partido-card">
            <div className="partido-info">
              <p><strong>Cancha:</strong> {partido.nombre_cancha}</p>
              <p><strong>Fecha:</strong> {new Date(partido.fecha).toLocaleDateString()}</p>
              <p><strong>Hora:</strong> {partido.hora}</p>
            </div>
            <button
              className="btn-ingresar-resultado"
              onClick={() => handleOpenModal(partido)}
            >
              Ingresar resultado
            </button>
          </div>
        ))}
      </div>
      
      {isModalOpen && (
        <ModalResultado
          partido={selectedPartido}
          onClose={handleCloseModal}
          onSaved={onResultadoGuardado}
        />
      )}
    </div>
  );
};

export default MisPartidos;
