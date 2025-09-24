import "./RequestReject.css"

const RequestReject = ({name, cancha}) => {
    return(
        <div className="requestReject-container">
            <p>Tu solicitud para unirte al partido de <strong>{name}</strong> en <strong>{cancha}</strong> fue <strong>rechazada</strong>. Puedes buscar otro partido.</p>
        </div>
    );
}

export default RequestReject;