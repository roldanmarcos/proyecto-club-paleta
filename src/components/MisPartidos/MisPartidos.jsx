import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from "../../lib/supabaseClient";
import { useNavigate } from 'react-router-dom'
import ModalResultado from './ModalResultado';
import './MisPartidos.css';


const MisPartidos = () => {
  const navigate = useNavigate();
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
    handleCloseModal();
    fetchPartidos(); 
  };

  if (loading) return <div className="loading-container">Cargando partidos...</div>;
  
  return (
    <div className="mis-partidos-container">
      <h1>Mis partidos</h1>

      {error && <div className="error-message main-error">{error}</div>}
      
      {!loading && partidos.length === 0 && !error && (
        <div className="empty-state-container">
          <div className="empty-state-icon">
            <i className="ph-fill ph-trophy"></i>
          </div>
          <h2>¡Estás al día!</h2>
          <p>No tenés partidos pendientes para cargar un resultado.</p>
          <button className="btn-cta"
             onClick={() => navigate('/home-canchero')}>
            Volver al Inicio
          </button>
        </div>
      )}

      <div className="lista-partidos">
        {partidos.map((partido) => (
          <div key={partido.id} className="partido-card">
            <div className="partido-info">
              <p><strong>Cancha:</strong> {partido.nombre_cancha}</p>
              <p><strong>Fecha:</strong> {new Date(partido.fecha).toLocaleDateString()}</p>
              <p><strong>Hora:</strong> {partido.hora.substring(0, 5)}</p>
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
