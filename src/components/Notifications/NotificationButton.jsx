import { useState, useEffect } from "react";
import NotificationList from "./NotificationList";
import NotificationLogo from "../../assets/notification-logo.svg"; 
import "./Notifications.css";
import { supabase } from "../../lib/supabaseClient";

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

  // Función para eliminar notificación
  const deleteNotification = async (notificationId) => {
    try {
      const { error } = await supabase
        .from("notificaciones")
        .delete()
        .eq("id", notificationId);

      if (!error) {
        // Actualizar el estado local
        setNotifications(prev => prev.filter(n => n.id !== notificationId));
      } else {
        console.error("Error al eliminar notificación:", error);
      }
    } catch (error) {
      console.error("Error al eliminar notificación:", error);
    }
  };

  // Badge si hay notificaciones no leídas
  const hasNew = notifications.some(n => !n.leida);

  // Función para abrir/cerrar panel y marcar como leídas
  const handleToggle = async () => {
    setOpen(prevOpen => !prevOpen);

    if (!open) { // Si se va a abrir
      const notReadIds = notifications.filter(n => !n.Leido).map(n => n.id);
      if (notReadIds.length > 0) {
        // Actualizamos en la BD
        await supabase
          .from("notificaciones")
          .update({ leida: true })
          .in("id", notReadIds);

        // Actualizamos localmente
        setNotifications(prev =>
          prev.map(n => ({ ...n, leida: true }))
        );
      }
    }
  };

  return (
    <div className="notification-container">
      {/* Botón con tu ícono */}
      <div 
        className={`notification-icon ${hasNew ? "has-new" : ""}`}
        onClick={handleToggle}
      >
        <img src={NotificationLogo} alt="Notificaciones" />
        {hasNew && <span className="notification-badge"></span>}
      </div>

      {/* Lista desplegable */}
      {open && (
        <NotificationList 
          notifications={notifications} 
          onDeleteNotification={deleteNotification}
        />
      )}
    </div>
  );
}