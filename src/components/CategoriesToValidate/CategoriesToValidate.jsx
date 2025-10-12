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
  const [showModal, setShowModal] = useState(false);
  const [selectedJugador, setSelectedJugador] = useState(null);
  const [nuevaCategoria, setNuevaCategoria] = useState("");
    const categorias = [
        "Primera A",
        "Primera B",
        "Segunda",
        "Tercera"];
    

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
    setSelectedJugador(jugador);
    setNuevaCategoria("");
    setShowModal(true);
  };

  const handleCerrarModal = () => {
    setShowModal(false);
    setSelectedJugador(null);
    setNuevaCategoria("");
  };

  const handleEnviarAjuste = async () => {
    if (!nuevaCategoria) {
      showToast("Por favor selecciona una categoría", "error");
      return;
    }

    try {
      // Actualizar la categoría y marcar como validada
      const { error: updateError } = await supabase
        .from("jugadores")
        .update({
          categoria: nuevaCategoria,
          categoria_validada: true,
        })
        .eq("id", selectedJugador.id);

      if (updateError) throw updateError;

      // Crear notificación para el jugador
      const { error: notifError } = await supabase
        .from("notificaciones")
        .insert({
          user_id: selectedJugador.user_id,
          mensaje: `Tu categoría fue ajustada a ${nuevaCategoria} por el canchero.`,
          leida: false,
          fecha_creacion: new Date().toISOString(),
        });

      if (notifError) console.error("Error creando notificación:", notifError);

      // Actualizar la lista
      setJugadores(jugadores.filter((j) => j.id !== selectedJugador.id));
      showToast(
        `Categoría ajustada a ${nuevaCategoria} exitosamente`,
        "success"
      );
      handleCerrarModal();
    } catch (error) {
      console.error("Error ajustando categoría:", error);
      showToast("Error al ajustar la categoría", "error");
    }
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

      {showModal && (
        <div className="modal-overlay" onClick={handleCerrarModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 className="modal-title">Ajustar categoría</h3>

            <div className="modal-jugador-info">
              <p>
                <strong>
                  {selectedJugador?.nombre} {selectedJugador?.apellido}
                </strong>
              </p>
              <p>
                Categoría actual:{" "}
                <span className="categoria-actual">
                  {selectedJugador?.categoria}
                </span>
              </p>
            </div>

            <div className="modal-field">
              <label className="modal-label">Nueva categoría</label>
              <select
                value={nuevaCategoria}
                onChange={(e) => setNuevaCategoria(e.target.value)}
                className="modal-select"
              >
                <option value="">Seleccionar categoría</option>
                {categorias.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="modal-actions">
              <button
                className="btn-modal-cancelar"
                onClick={handleCerrarModal}
              >
                Cancelar
              </button>
              <button className="btn-modal-enviar" onClick={handleEnviarAjuste}>
                Enviar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoriesToValidate;
