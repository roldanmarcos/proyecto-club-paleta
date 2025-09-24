// src/hooks/useAcceptRequest.js
import { useState } from "react";
import { supabase } from "../lib/supabaseClient";

export const useAcceptRequest = () => {
  const [loading, setLoading] = useState(false);

  const updateRequest = async (inscripcionId, newEstado) => {
    if (!inscripcionId) {
      console.error("Error: inscripcionId es undefined");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("inscripciones")
        .update({ estado: newEstado })
        .eq("id", inscripcionId)
        .select();

      if (error) throw error;

      console.log("Inscripción actualizada:", data[0]);
      return data[0];
    } catch (err) {
      console.error("Error al actualizar solicitud:", err.message);
    } finally {
      setLoading(false);
    }
  };

  return { updateRequest, loading };
};