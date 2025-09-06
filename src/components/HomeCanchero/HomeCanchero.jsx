import React from 'react';
import './HomeCanchero.css';
import logo from '../../assets/clubpaleta.png';

const HomeCanchero = () => {
  return (
    <div className="home-container">
      <div className="logo-container">
            <img src={logo} alt="Club Paleta" className="logo-img" />
          </div>
      <div className="menu-wrapper">
        <div className="menu-container">
          <button className="menu-btn primary">
            MIS PARTIDOS
          </button>
          <button className="menu-btn primary">
            PARTIDOS POR DETERMINAR
          </button>
          <button className="menu-btn primary">
            CATEGORIAS POR VALIDAR
          </button>
          <button className="menu-btn primary">
            MI PERFIL
          </button>
        </div>
      </div>
    </div>
  );
};

export default HomeCanchero;
