import "../RequestSuccess/RequestSuccess.css"

const DeterminacionRechazada = ({cancha, dia, hora}) => {
    return(
        <div className="requestReject-container">
            <p>Tu partido en <strong>{cancha}</strong> el <strong>{dia}</strong> a las <strong>{hora}</strong> fue rechazda.</p>
        </div>
    );
}

export default DeterminacionRechazada;