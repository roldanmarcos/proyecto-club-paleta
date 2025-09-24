import "./Notifications.css";
import Request from "./Messages/Request/Request";
import RequestSuccess from "./Messages/RequestSuccess/RequestSuccess";
import RequestReject from "./Messages/RequestReject/RequestReject";

export default function NotificationList({ notifications }) {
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

          switch (n.tipo) {
            case "inscripcion_partido":
              return (
                <div key={n.id} className="notification-item">
                  <Request
                    id={payload.inscripcion_id}
                    name={payload.nombre}
                    lastname={payload.apellido}
                    category={payload.categoria}
                    position={payload.posicion}
                    initialStatus={payload.estado}
                  />
                </div>
              );

            case "respuesta_inscripcion":
              return (
                <div key={n.id} className="notification-item">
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
              );

            default:
              return (
                <div key={n.id} className="notification-item">
                  Notificación de tipo: {n.tipo}
                </div>
              );
          }
        })
      )}
    </div>
  );
}