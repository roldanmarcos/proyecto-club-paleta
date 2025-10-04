import React from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useDeterminedGames } from '../../hooks/useDeterminedGames';
import './DeterminedGames.css';
import logo from '../../assets/clubpaleta.png';

export default function DeterminedGames() {
  const { partidos, loading, error, setPartidos } = useDeterminedGames();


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
                        onClick={() => handleAceptar(partido.id)}
                      >
                        Determinar solicitud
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
    </div>
  );
}
