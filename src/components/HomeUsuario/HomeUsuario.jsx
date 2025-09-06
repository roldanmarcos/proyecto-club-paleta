import React from 'react';
import './HomeUsuario.css';
import logo from '../../assets/clubpaleta-logoWhite.png';
import logoUsuario from '../../assets/usuario.png';

const HomeUsuario = () => {
  return (
    <div className="page-container">
      {/* Header */}
      <div className="header">
        {/* Profile Icon - Placeholder for imported image */}
        <div className="profile-icon">
          <img src={logoUsuario} alt="Logo Usuario" className="profile-icon" />
        </div>
        
        {/* Club Paleta Logo - Placeholder for imported image */}
        <div className="logo">
          <img src={logo} alt="Club Paleta" className="logo" />
        </div>
        
        <div className="spacer"></div>
      </div>

      <div className="main-content">
        
       
        <div className="partidos-container">
          <div className="partidos-list">
            <div className="match-item"></div>
            <div className="match-item"></div>
            <div className="match-item"></div>
            <div className="match-item"></div>
            <div className="match-item"></div>
          </div>
        </div>

        <div className="buttons-container">
          <button className="action-button crear-partido">
            Crear partido
          </button>
          
          <button className="action-button mis-partidos">
            Mis partidos
          </button>
        </div>
      </div>
    </div>
  );
};

export default HomeUsuario;