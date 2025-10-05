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

  const handleAceptar = (partido) => {
    setSelectedPartido(partido);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedPartido(null);
    setMotivo('');
  };


  return (
    <div className="page-container">
      <div className="logo">
        <img src={logo} alt="Club Paleta" className="logo-img" />
      </div>
      
      <div className="main-content">
        <div className="partidos-container">
          <div className="partidos-wrapper">
            <h2 className="titulo-seccion">Partidos Pendientes</h2>
           
            <div className="partidos-list">
              {loading ? (
                <div className="loading">Cargando partidos...</div>
              ) : error ? (
                <div className="error">Error: {error}</div>
              ) : partidos.length > 0 ? (
                partidos.map((partido) => (
                  <div key={partido.id} className="partido-item">
                    <div className="partido-info">
                      <div className="info-nombre">
                        <span className="nombre-creador">{partido.nombre_creador}</span>
                      </div>
                      <div className="info-fecha-hora">
                        <span className="fecha">{partido.fecha}</span>
                        <span className="hora">{partido.hora}</span>
                      </div>
                      <div className="info-categoria">
                        <span className="categoria">{partido.categoria}</span>
                      </div>
                      <div className="info-jugadores">
                        <span className="jugadores">
                          {partido.jugadores_confirmados}/{partido.jugadores_total}
                        </span>
                      </div>
                    </div>
                   
                    <div className="partido-acciones">
                      <button
                        className="btn-determinar"
                        onClick={() => handleAceptar(partido)}
                      >
                        Determinar partido
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-partidos">
                  No hay partidos pendientes a determinar.
                </div>
              )}
            </div>
            
            {partidos.length > 5 && (
              <div className="scroll-indicator">
                Desliza para ver más partidos
              </div>
            )}
          </div>
        </div>
      </div>

     
      {modalOpen && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={handleCloseModal}>
              ×
            </button>
            
            <h3 className="modal-title">Determinar partido</h3>
            
            <div className="modal-buttons">
              <button className="modal-btn modal-btn-aceptar" >
                Aceptar
              </button>
              <button className="modal-btn modal-btn-rechazar">
                Rechazar
              </button>
            </div>

            <div className="modal-motivo">
              <label className="motivo-label">Motivo:</label>
              <input 
                type="text" 
                className="motivo-input" 
                placeholder="Escribir el motivo"
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
              />
            </div>

            <button className="modal-btn-enviar">
              Enviar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}