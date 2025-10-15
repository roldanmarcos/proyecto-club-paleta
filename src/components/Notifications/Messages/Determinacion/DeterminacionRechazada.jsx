import "../RequestSuccess/RequestSuccess.css";

const DeterminacionRechazada = ({ cancha, dia, hora, motivo }) => {
  const fechaCorta = dia?.split("/").slice(0, 2).join("/");

  return (
    <div className="requestReject-container">
      <p>
        Tu partido en <strong>{cancha}</strong> el <strong>{fechaCorta}</strong> a las <strong>{hora}</strong> fue rechazado. 
        <br />
        Motivo: {motivo}
      </p>
    </div>
  );
};

export default DeterminacionRechazada;