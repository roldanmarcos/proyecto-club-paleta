import { useState } from "react";
import { supabase } from "../lib/supabaseClient";

export function useRegisterJugador() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const register = async ({
    nombre,
    apellido,
    email,
    contrasena,
    categoria,
    cancha_validacion,
  }) => {
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      // Crear usuario en Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password: contrasena,
      });

      if (authError) throw authError;

      // Insertar datos del jugador en la tabla
      const { error: dbError } = await supabase.from("jugadores").insert([
        {
          nombre,
          apellido,
          email,
          contrasena,
          categoria,
          cancha_validacion,
          user_id: authData.user.id,
        },
      ]);

      if (dbError) throw dbError;

      setSuccess(true);
      return { success: true };
    } catch (error) {
      setError(error.message);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  return { register, loading, error, success };
}
