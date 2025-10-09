import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "../components/Login/Login";
import HomeUsuario from '../components/HomeUsuario/HomeUsuario';
import HomeCanchero from '../components/HomeCanchero/HomeCanchero';
import RegistroPage from "./RegistroPage";
import DeterminedGames from '../components/DeterminedGames/DeterminedGames';
import CategoriesToValidate from "../components/CategoriesToValidate/CategoriesToValidate";

function App() {
  return (
    <Router>
      <Routes>
        {/* Ruta inicial */}
        <Route path="/" element={<Login />} />

        {/* Registro */}
        <Route path="/registro" element={<RegistroPage />} />
        
        {/* Home de Jugador */}
        <Route path="/home-usuario" element={<HomeUsuario/>} />

        {/* Home de Canchero */}
        <Route path="/home-canchero" element={<HomeCanchero />} />

        <Route path="/determined-games" element={<DeterminedGames />} />

        <Route path="/categories-to-validate" element={<CategoriesToValidate />} />
        
      </Routes>
    </Router>
  );
}

export default App;
