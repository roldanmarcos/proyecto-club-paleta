import React, { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useDeterminedGames } from '../../hooks/useDeterminedGames';
import './DeterminedGames.css';
import logo from '../../assets/clubpaleta.png';

export default function DeterminedGames() {
  const { partidos, loading, error, setPartidos } = useDeterminedGames();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPartido, setSelectedPartido] = useState(null);
  const [motivo, setMotivo] = useState('');

  const handleOpenModal = (partido) => {
    setSelectedPartido(partido);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedPartido(null);
    setMotivo('');
  };

  // Helpers
  const toDDMMYY = (rawDate) => {
    try {
      const d = new Date(rawDate);
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const yy = String(d.getFullYear()).slice(-2);
      return `${dd}/${mm}/${yy}`;
    } catch {
      return rawDate;
    }
  };

  const canchaDisplay = (p) => p?.cancha || p?.nombre_cancha || 'la cancha asignada';

 const handleAceptar = async () => {
  if (!selectedPartido?.id) return;

  try {
    // 1) Actualizar el partido con cancha_validacion = 'confirmado'
    const { error: updateError } = await supabase
      .from('partidos')
      .update({ determinacion: 'confirmado' })
      .eq('id', selectedPartido.id);

    if (updateError) {
      console.error(updateError);
      alert('No se pudo confirmar el partido.');
      return;
    }

    // 2) Obtener datos del partido para notificación
    const { data: partidoData, error: partidoError } = await supabase
      .from('partidos')
      .select('fecha, hora, nombre_cancha')
      .eq('id', selectedPartido.id)
      .maybeSingle();

    if (partidoError || !partidoData) {
      console.error(partidoError);
      alert('No se pudo obtener información del partido.');
      return;
    }

    const fechaTxt = toDDMMYY(partidoData.fecha);
    const horaTxt = partidoData.hora;
    const canchaTxt = partidoData.nombre_cancha || 'la cancha asignada';

    // 3) Obtener jugadores confirmados de la tabla inscripciones
    const { data: inscriptos, error: inscError } = await supabase
      .from('inscripciones')
      .select('jugador_id')
      .eq('partido_id', selectedPartido.id)
      .eq('estado', 'confirmado');

    if (inscError) {
      console.error(inscError);
      return;
    }

    if (!inscriptos || inscriptos.length === 0) return;

  

    // 5) Actualizar UI
    setPartidos((prev) => prev.filter((p) => p.id !== selectedPartido.id));
    handleCloseModal();

  } catch (e) {
    console.error(e);
    alert('Ocurrió un error al confirmar el partido.');
  }
};

  const handleRechazar = async () => {
  if (!selectedPartido?.id) return;



  try {
    // 1) Actualizar el partido con cancha_validacion = 'rechazado'
    const { error: updateError } = await supabase
      .from('partidos')
      .update({ determinacion: 'rechazado' })
      .eq('id', selectedPartido.id);

    if (updateError) {
      console.error(updateError);
      alert('No se pudo rechazar el partido.');
      return;
    }

    // 2) Obtener datos del partido para notificación
    const { data: partidoData, error: partidoError } = await supabase
      .from('partidos')
      .select('fecha, hora, nombre_cancha')
      .eq('id', selectedPartido.id)
      .maybeSingle();

    if (partidoError || !partidoData) {
      console.error(partidoError);
      alert('No se pudo obtener información del partido.');
      return;
    }

    const fechaTxt = toDDMMYY(partidoData.fecha);
    const horaTxt = partidoData.hora;
    const canchaTxt = partidoData.nombre_cancha || 'la cancha asignada';

    // 3) Obtener jugadores de la tabla inscripciones
    const { data: inscriptos, error: inscError } = await supabase
      .from('inscripciones')
      .select('jugador_id')
      .eq('partido_id', selectedPartido.id);

    if (inscError) {
      console.error(inscError);
      return;
    }

    if (!inscriptos || inscriptos.length === 0) return;


    // 5) Actualizar UI
    setPartidos((prev) => prev.filter((p) => p.id !== selectedPartido.id));
    handleCloseModal();

  } catch (e) {
    console.error(e);
    alert('Ocurrió un error al rechazar el partido.');
  }
};

  return (
    <div className="dpage-container">
      <div className="logoDg">
        <img src={logo} alt="Club Paleta" className="logo-dg" />
      </div>
      
      <div className="main-contentDG">
        <div className="partidos-containerDG">
          <div className="partidos-wrapperDG">
            <h2 className="titulo-seccionDG">Partidos Pendientes</h2>
           
            <div className="partidos-listDG">
              {loading ? (
                <div className="loading">Cargando partidos...</div>
              ) : error ? (
                <div className="error">Error: {error}</div>
              ) : partidos.length > 0 ? (
                partidos.map((partido) => (
                  <div key={partido.id} className="partido-itemDG">
                    <div className="partido-infoDG">
                      <div className="info-nombreDG">
                        <span className="nombre-creadorDG">{partido.nombre_creador}</span>
                      </div>
                      <div className="info-fecha-horaDG">
                        <span className="fechaDG">{partido.fecha}</span>
                        <span className="horaDG">{partido.hora}</span>
                      </div>
                      <div className="info-categoriaDG">
                        <span className="categoriaDG">{partido.categoria}</span>
                      </div>
                      <div className="info-jugadoresDG">
                        <span className="jugadoresDG">
                          {partido.jugadores_confirmados}/{partido.jugadores_total}
                        </span>
                      </div>
                    </div>
                   
                    <div className="partido-accionesDG">
                      <button
                        className="btn-determinarDG"
                        onClick={() => handleOpenModal(partido)}
                      >
                        Determinar partido
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-partidosDG">
                  No hay partidos pendientes a determinar.
                </div>
              )}
            </div>

            {partidos.length > 5 && (
              <div className="scroll-indicatorDG">
                Desliza para ver más partidos
              </div>
            )}
          </div>
        </div>
      </div>

      {modalOpen && (
        <div className="modal-overlayDG" onClick={handleCloseModal}>
          <div className="modal-contentDG" onClick={(e) => e.stopPropagation()}>
            <button className="modal-closeDG" onClick={handleCloseModal}>
              ×
            </button>
            
            <h3 className="modal-titleDG">Determinar partido</h3>
            
            <div className="modal-buttons">
              <button className="modal-btn modal-btn-aceptar" onClick={handleAceptar}>
                Aceptar
              </button>
              <button className="modal-btn modal-btn-rechazar" onClick={handleRechazar}>
                Rechazar
              </button>
            </div>

            <div className="modal-motivoDG">
              <label className="motivo-labelDG">Motivo:</label>
              <input 
                type="text" 
                className="motivo-inputDG" 
                placeholder="Escribir el motivo"
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
              />
            </div>

            <button className="modal-btn-enviarDG">
              Enviar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
