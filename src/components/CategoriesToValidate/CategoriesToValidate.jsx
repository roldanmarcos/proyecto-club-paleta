import React, { useState, useEffect } from "react";
import "./CategoriesToValidate.css";
import logo from "../../assets/clubpaleta.png";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";

const CategoriesToValidate = () => {
  const navigate = useNavigate();
  const [jugadores, setJugadores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancheroData, setCancheroData] = useState(null);
  const [toast, setToast] = useState({ show: false, message: "", type: "" });

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: "", type: "" });
    }, 3000);
  };

  useEffect(() => {
    fetchCancheroData();
  }, []);

  useEffect(() => {
    if (cancheroData?.nombre_cancha) {
      fetchJugadores();
    }
  }, [cancheroData]);

  const fetchCancheroData = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data, error } = await supabase
          .from("cancheros")
          .select("*")
          .eq("user_id", user.id)
          .single();

        if (error) throw error;
        setCancheroData(data);
      }
    } catch (error) {
      console.error("Error fetching canchero data:", error);
    }
  };

  const fetchJugadores = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("jugadores")
        .select("*")
        .eq("categoria_validada", false)
        .eq("cancha_validacion", cancheroData.nombre_cancha)
        .order("fecha_creacion", { ascending: false });

      if (error) throw error;
      setJugadores(data || []);
    } catch (error) {
      console.error("Error fetching jugadores:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmar = async (jugadorId) => {
    try {
      const { error } = await supabase
        .from("jugadores")
        .update({ categoria_validada: true })
        .eq("id", jugadorId);

      if (error) throw error;

      // Actualizar la lista
      setJugadores(jugadores.filter((j) => j.id !== jugadorId));
      showToast("Categoría confirmada exitosamente", "success");
    } catch (error) {
      console.error("Error confirmando categoría:", error);
      showToast("Error al confirmar la categoría", "error");
    }
  };

  const handleAjustar = (jugador) => {
    // Aquí puedes navegar a una página de ajuste o mostrar un modal
    navigate(`/ajustar-categoria/${jugador.id}`, { state: { jugador } });
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  return (
    <div className="validate-container">
      <div className="logo-container">
        <img src={logo} alt="Club Paleta" className="logo-img" />
      </div>

      <div className="content-wrapper">
        <h2 className="page-title">CATEGORÍAS POR VALIDAR</h2>

        {loading ? (
          <div className="loading">Cargando...</div>
        ) : jugadores.length === 0 ? (
          <div className="no-data">
            No hay categorías pendientes de validación
          </div>
        ) : (
          <div className="jugadores-list">
            {jugadores.map((jugador) => (
              <div key={jugador.id} className="jugador-card">
                <div className="jugador-info">
                  <span className="jugador-nombre">
                    {jugador.nombre} {jugador.apellido}
                  </span>
                  <span className="jugador-fecha">
                    {formatDate(jugador.fecha_creacion)}
                  </span>
                  <span className="jugador-categoria">
                    {jugador.categoria || "Sin categoría"}
                  </span>
                </div>
                <div className="jugador-actions">
                  <button
                    className="btn-confirmar"
                    onClick={() => handleConfirmar(jugador.id)}
                  >
                    Confirmar
                  </button>
                  <button
                    className="btn-ajustar"
                    onClick={() => handleAjustar(jugador)}
                  >
                    Ajustar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {toast.show && (
        <div className={`toast toast-${toast.type}`}>{toast.message}</div>
      )}
    </div>
  );
};

export default CategoriesToValidate;
