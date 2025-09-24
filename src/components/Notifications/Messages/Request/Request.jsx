import "./Request.css";
import { useState } from "react";
import { useAcceptRequest } from "../../../../hooks/useAcceptRequest";

const Request = ({ id, name, lastname, category, position, initialStatus }) => {
  const { updateRequest, loading } = useAcceptRequest();
  
  // Inicializamos con "pendiente" si initialStatus es undefined
  const [status, setStatus] = useState(initialStatus ?? "pendiente");

  const handleAccept = async () => {
    await updateRequest(id, "confirmado");
    setStatus("confirmado");
  };

  const handleReject = async () => {
    await updateRequest(id, "rechazado");
    setStatus("rechazado");
  };

  return (
    <div className="request-container">
      <p>
        <strong>{name} {lastname}</strong> quiere unirse a tu partida
      </p>
      <p>Categoría: {category}, Posición: {position}</p>

      {status !== "pendiente" ? (
        <p className={`request-status ${status}`}>
          {status === "confirmado"
            ? "La solicitud fue aceptada ✅"
            : "La solicitud fue rechazada ❌"}
        </p>
      ) : (
        <div className="request-buttons">
          <button
            className="accept"
            onClick={handleAccept}
            disabled={loading}
          >
            Aceptar
          </button>
          <button
            className="reject"
            onClick={handleReject}
            disabled={loading}
          >
            Rechazar
          </button>
        </div>
      )}
    </div>
  );
};

export default Request;