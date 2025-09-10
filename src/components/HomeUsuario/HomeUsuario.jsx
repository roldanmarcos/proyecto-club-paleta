import { useState } from 'react';
import './HomeUsuario.css';
import logo from '../../assets/clubpaleta-logoWhite.png';
import logoUsuario from '../../assets/usuario.png';
import CreateGame from '../CreateGame/CreateGame';

const HomeUsuario = () => {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="page-container">
      <div className="header">
        <div className="profile-icon">
          <img src={logoUsuario} alt="Logo Usuario" className="profile-icon" />
        </div>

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
          <button
            className="action-button crear-partido"
            onClick={() => setShowModal(true)}
          >
            Crear partido
          </button>

          <button className="action-button mis-partidos">
            Mis partidos
          </button>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button
              className="close-button"
              onClick={() => setShowModal(false)}
            >
              ✖
            </button>
            <CreateGame onClose={() => setShowModal(false)} />
          </div>
        </div>
      )}
    </div>
  );
};

export default HomeUsuario;