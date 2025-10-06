import "./Notifications.css";
import Request from "./Messages/Request/Request";
import RequestSuccess from "./Messages/RequestSuccess/RequestSuccess";
import RequestReject from "./Messages/RequestReject/RequestReject";
import DeterminacionConfirmada from "./Messages/Determinacion/DeterminacionConfirmada";
import DeterminacionRechazada from "./Messages/Determinacion/DeterminacionRechazada";

export default function NotificationList({ notifications, onDeleteNotification }) {

  const canDeleteNotification = (notification) => {
    if (notification.tipo === "inscripcion_partido") {
      const payload = notification.payload
        ? typeof notification.payload === "string"
          ? JSON.parse(notification.payload)
          : notification.payload
        : {};
      return payload.estado !== "pendiente";
    }
    return true;
  };

  const handleDelete = (notificationId) => {
    onDeleteNotification(notificationId);
  };

  return (
    <div className="notification-list">
      <p className="Notificaciones">Notificaciones</p>
      <div className="divider"></div>

      {notifications.length === 0 ? (
        <p className="notification-empty">No hay notificaciones</p>
      ) : (
        notifications.map((n) => {
          const payload = n.payload
            ? typeof n.payload === "string"
              ? JSON.parse(n.payload)
              : n.payload
            : {};
          
          const canDelete = canDeleteNotification(n);

          switch (n.tipo) {
            case "inscripcion_partido":
              return (
                <div key={n.id} className="notification-item">
                  {canDelete && (
                    <button 
                      className="delete-notification-btn"
                      onClick={() => handleDelete(n.id)}
                      aria-label="Eliminar notificación"
                    >
                      ×
                    </button>
                  )}
                  <div className="notification-content">
                    <Request
                      id={payload.inscripcion_id}
                      name={payload.nombre}
                      lastname={payload.apellido}
                      category={payload.categoria}
                      position={payload.posicion}
                      initialStatus={payload.estado}
                    />
                  </div>
                </div>
              );

            case "respuesta_inscripcion":
              return (
                <div key={n.id} className="notification-item">
                  {canDelete && (
                    <button 
                      className="delete-notification-btn"
                      onClick={() => handleDelete(n.id)}
                      aria-label="Eliminar notificación"
                    >
                      ×
                    </button>
                  )}
                  <div className="notification-content">
                    {payload.estado === "rechazado" ? (
                      <RequestReject
                        name={`${payload.nombre} ${payload.apellido}`}
                        cancha={payload.cancha}
                      />
                    ) : (
                      <RequestSuccess
                        name={`${payload.nombre} ${payload.apellido}`}
                        cancha={payload.cancha}
                        time={payload.hora}
                      />
                    )}
                  </div>
                </div>
              );

            case "determinacion_partido": // nuevo tipo de notificación
              return (
                <div key={n.id} className="notification-item">
                  {canDelete && (
                    <button 
                      className="delete-notification-btn"
                      onClick={() => handleDelete(n.id)}
                      aria-label="Eliminar notificación"
                    >
                      ×
                    </button>
                  )}
                  <div className="notification-content">
                    {payload.determinacion === "rechazado" ? (
                      <DeterminacionRechazada
                        cancha={payload.cancha}
                        dia={payload.fecha}
                        hora={payload.hora}
                        motivo={payload.motivo} // si querés mostrar motivo
                      />
                    ) : (
                      <DeterminacionConfirmada
                        cancha={payload.cancha}
                        dia={payload.fecha}
                        hora={payload.hora}
                      />
                    )}
                  </div>
                </div>
              );

            default:
              return (
                <div key={n.id} className="notification-item">
                  {canDelete && (
                    <button 
                      className="delete-notification-btn"
                      onClick={() => handleDelete(n.id)}
                      aria-label="Eliminar notificación"
                    >
                      ×
                    </button>
                  )}
                  <div className="notification-content">
                    Notificación de tipo: {n.tipo}
                  </div>
                </div>
              );
          }
        })
      )}
    </div>
  );
}