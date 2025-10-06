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
                        onClick={() => handleAceptar(partido)}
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
              <button className="modal-btn modal-btn-aceptar" >
                Aceptar
              </button>
              <button className="modal-btn modal-btn-rechazar">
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