import { useState } from "react";
import { supabase } from "../lib/supabaseClient";

export function useRegisterCanchero() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const register = async ({
    nombre,
    apellido,
    email,
    contrasena,
    nombre_cancha,
    zona,
    direccion,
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

      // Insertar datos del canchero en la tabla
      const { error: dbError } = await supabase.from("cancheros").insert([
        {
          nombre,
          apellido,
          email,
          contrasena,
          nombre_cancha,
          zona,
          direccion,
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
