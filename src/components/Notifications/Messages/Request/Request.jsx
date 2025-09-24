import "./Request.css";
import { useState, useEffect } from "react";
import { useAcceptRequest } from "../../../../hooks/useAcceptRequest";
import { supabase } from "../../../../lib/supabaseClient";

const Request = ({ id, name, lastname, category, position }) => {
  const { updateRequest, loading } = useAcceptRequest();
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const fetchStatus = async () => {
      if (!id) return;
      const { data, error } = await supabase
        .from("inscripciones")
        .select("estado")
        .eq("id", id)
        .single();

      if (!error && data) {
        setStatus(data.estado);
      }
    };

    fetchStatus();
  }, [id]);

  const handleAccept = async () => {
    const updated = await updateRequest(id, "confirmado");
    if (updated) setStatus("confirmado");
  };

  const handleReject = async () => {
    const updated = await updateRequest(id, "rechazado");
    if (updated) setStatus("rechazado");
  };

  if (status === null) return null;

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