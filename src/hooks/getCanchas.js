import { supabase } from "../lib/supabaseClient";

export async function getCanchas() {
  const { data, error } = await supabase
    .from("cancheros")
    .select("id, nombre_cancha");

  if (error) {
    console.error("Error obteniendo canchas:", error.message);
    return [];
  }

  return data.map(c => ({
    id: c.id,
    nombre: c.nombre_cancha
  }));
}
