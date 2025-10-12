import { useState, useEffect } from "react";
import { useInscripciones } from "../../hooks/useInscripciones";
import "./ModalSolicitudUnirse.css";

const ModalSolicitudUnirse = ({ partido, onClose, onSuccess }) => {
  const [posicionSeleccionada, setPosicionSeleccionada] = useState("");
  const [posicionesDisponibles, setPosicionesDisponibles] = useState([]);
  const [loadingPosiciones, setLoadingPosiciones] = useState(true);

  const {
    enviarSolicitud,
    obtenerPosicionesDisponibles,
    loading,
    error,
    success,
  } = useInscripciones();

  const posicionesLabels = {
    "Saguero 1": "Saguero 1",
    "Delantero 1": "Delantero 1",
    "Saguero 2": "Saguero 2",
    "Delantero 2": "Delantero 2",
    medio: "Medio",
  };

  useEffect(() => {
    const cargarPosiciones = async () => {
      setLoadingPosiciones(true);
      const posiciones = await obtenerPosicionesDisponibles(
        partido.id,
        partido.jugadores.total
      );
      setPosicionesDisponibles(posiciones);
      setLoadingPosiciones(false);
    };

    if (partido) {
      cargarPosiciones();
    }
  }, [partido, obtenerPosicionesDisponibles]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!posicionSeleccionada) {
      return;
    }

    const result = await enviarSolicitud({
      partidoId: partido.id,
      posicion: posicionSeleccionada,
    });

    if (result.success) {
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 2000);
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (success) {
    return (
      <div className="modal-overlay" onClick={handleOverlayClick}>
        <div className="solicitud-modal">
          <button className="close-button" onClick={onClose}>
						✖
          </button>
          <div className="success-message">
            <h3>¡Perfecto!</h3>
            <p>Tu solicitud fue enviada con éxito.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="solicitud-modal">
        <button className="close-button" onClick={onClose}>
					✖
        </button>

        <h2>Solicitud de unión</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="posicion">Posición deseada</label>
            {loadingPosiciones ? (
              <div className="loading-posiciones">Cargando posiciones...</div>
            ) : (
              <select
                id="posicion"
                value={posicionSeleccionada}
                onChange={(e) => setPosicionSeleccionada(e.target.value)}
                required
              >
                <option value="">Seleccionar posición</option>
                {posicionesDisponibles.map((posicion) => (
                  <option key={posicion} value={posicion}>
                    {posicionesLabels[posicion]}
                  </option>
                ))}
              </select>
            )}
          </div>

          {error && <div className="error-message">{error}</div>}

          {posicionesDisponibles.length === 0 && !loadingPosiciones && (
            <div className="warning-message">
							No hay posiciones disponibles en este momento.
            </div>
          )}

          <button
            type="submit"
            className="submit-button"
            disabled={
              loading ||
							!posicionSeleccionada ||
							loadingPosiciones ||
							posicionesDisponibles.length === 0
            }
          >
            {loading ? "Enviando..." : "Enviar solicitud"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ModalSolicitudUnirse;
