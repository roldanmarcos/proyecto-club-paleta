import React from "react";
import "./HomeCanchero.css";
import logo from "../../assets/clubpaleta.png";
import { useNavigate } from "react-router-dom"; 
const HomeCanchero = () => {
  const navigate = useNavigate();  
  return (
    <div className="home-container">
      <div className="logo-container">
        <img src={logo} alt="Club Paleta" className="logo-img" />
      </div>
      <div className="menu-wrapper">
        <div className="menu-container">
          <button className="menu-btn primary"
            onClick={() => navigate('/mis-partidos')}>
            MIS PARTIDOS
          </button>
          <button
            className="menu-btn primary"
            onClick={() => navigate("/determined-games")} 
          >
            PARTIDOS POR DETERMINAR
          </button>
          <button 
            className="menu-btn primary"
            onClick={() => navigate('/categories-to-validate')}
          >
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
