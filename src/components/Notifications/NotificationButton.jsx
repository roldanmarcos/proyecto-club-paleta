import { useState, useEffect } from "react";
import NotificationList from "./NotificationList";
import NotificationLogo from "../../assets/notification-logo.svg"; 
import "./Notifications.css";
import { supabase } from "../../lib/supabaseClient"; // asegurate de tenerlo configurado

export default function NotificationButton({ jugadorId }) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  // Traer notificaciones existentes
  useEffect(() => {
    async function fetchNotifications() {
      const { data, error } = await supabase
        .from("notificaciones")
        .select("*")
        .eq("jugador_id", jugadorId)
        .order("created_at", { ascending: false });
      if (!error) setNotifications(data);
    }

    fetchNotifications();
  }, [jugadorId]);

  // Suscribirse a notificaciones en tiempo real
  useEffect(() => {
    const channel = supabase
      .channel("notifications-channel")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notificaciones",
          filter: `jugador_id=eq.${jugadorId}`,
        },
        (payload) => {
          setNotifications(prev => [payload.new, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [jugadorId]);

  return (
    <div className="notification-container">
      {/* Botón con tu ícono */}
      <div 
        className="notification-icon" 
        onClick={() => setOpen(!open)}
      >
        <img src={NotificationLogo} alt="Notificaciones" />
      </div>

      {/* Lista desplegable */}
      {open && <NotificationList notifications={notifications} />}
    </div>
  );
}