import "./RequestSuccess.css"

const RequestSuccess = ({name, cancha, time}) => {
    return(
        <div className="requestSucccess-container">
            <p>Te uniste al partido de <strong>{name}</strong> en <strong>{cancha}</strong> a las <strong>{time.slice(0, 5)} exitosamente.</strong></p>
        </div>
    );
}

export default RequestSuccess;