import "./RequestSuccess.css"

const DeterminacionCofirmada = ({cancha, dia, hora}) => {
    return(
        <div className="requestSucccess-container">
            <p>Se confirmo tu partido en <strong>{cancha}</strong> el <strong>{dia}</strong> a las <strong>{hora}.</strong></p>
        </div>
    );
}

export default RequestSuccess;