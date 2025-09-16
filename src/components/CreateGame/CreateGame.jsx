import { useState, useEffect } from 'react';
import './CreateGame.css';
import { getCanchas } from '../../hooks/getCanchas';
import { createGame } from'../../hooks/createGame';

const CreateGame = ({ onClose, onCreated }) => {
  const [canchas, setCanchas] = useState([]);
  const [formData, setFormData] = useState({
    fecha: '',
    hora: '',
    cancha: '',
    categoria: '',
    cantidad: '',
  });

  useEffect(() => {
    async function fetchCanchas() {
      const data = await getCanchas();
      setCanchas(data);
    }
    fetchCanchas();
  }, []);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const generarHoras = () => {
    const horas = [];
    for (let i = 8; i <= 23; i++) {
      const hora = i.toString().padStart(2, '0');
      horas.push(`${hora}:00`);
      if (i < 23) horas.push(`${hora}:30`);
    }
    return horas;
  };

  const horasDisponibles = generarHoras();

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    if (!formData.fecha || !formData.hora || !formData.cancha || !formData.categoria || !formData.cantidad) {
      setSubmitMessage('Por favor completar todos los campos obligatorios para crear el partido.');
      setSubmitSuccess(false);
      return false;
    }

    const fechaHoraSeleccionada = new Date(`${formData.fecha}T${formData.hora}`);
    const ahora = new Date();
    const unaHoraMasTarde = new Date(ahora.getTime() + 60 * 60 * 1000);

    if (fechaHoraSeleccionada <= unaHoraMasTarde) {
      setSubmitMessage('La fecha y hora del partido deben ser futuras.');
      setSubmitSuccess(false);
      return false;
    }

    const canchaValida = canchas.some(c => c.id.toString() === formData.cancha);
    if (!canchaValida) {
      setSubmitMessage('La cancha seleccionada no está disponible.');
      setSubmitSuccess(false);
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    setSubmitMessage('');
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const canchaSeleccionada = canchas.find(c => c.id.toString() === formData.cancha);

      await createGame({
        fecha: formData.fecha,
        hora: formData.hora,
        cancha_id: formData.cancha,
        nombre_cancha: canchaSeleccionada.nombre,
        categoria: formData.categoria,
        cantidad: formData.cantidad,
      });

      if (onCreated) onCreated();

      setSubmitMessage("El partido fue creado exitosamente y ya está disponible para que otros jugadores se unan.");
      setSubmitSuccess(true);

      setTimeout(() => {
        setFormData({
          fecha: '',
          hora: '',
          cancha: '',
          categoria: '',
          cantidad: ''
        });
        onClose();
      }, 2000);

    } catch (error) {
      setSubmitMessage("Ocurrió un error al crear el partido. Intente nuevamente.");
      setSubmitSuccess(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatFechaMinima = () => {
    const hoy = new Date();
    return hoy.toISOString().split('T')[0];
  };

  return (
    <div className="create-game-container">
      <div className="create-game-header">
        <h2>Crear Partido</h2>
        <p>Completa todos los campos para crear un nuevo partido</p>
      </div>

      <div className="create-game-form">
        {/* Campo Fecha */}
        <div className="form-field">
          <label className="form-label">
            Fecha *
          </label>
          <input
            type="date"
            value={formData.fecha}
            min={formatFechaMinima()}
            onChange={(e) => handleInputChange('fecha', e.target.value)}
            className="form-input"
          />
        </div>

        {/* Campo Hora */}
        <div className="form-field">
          <label className="form-label">
            Hora *
          </label>
          <select
            value={formData.hora}
            onChange={(e) => handleInputChange('hora', e.target.value)}
            className="form-select"
          >
            <option value="">Seleccionar hora</option>
            {horasDisponibles.map(hora => (
              <option key={hora} value={hora}>{hora}</option>
            ))}
          </select>
        </div>

        {/* Campo Cancha */}
        <div className="form-field">
          <label className="form-label">
            Cancha *
          </label>
          <select
            value={formData.cancha}
            onChange={(e) => handleInputChange('cancha', e.target.value)}
            className="form-select"
          >
            <option value="">Seleccionar cancha</option>
            {canchas.map(cancha => (
              <option key={cancha.id} value={cancha.id}>
                {cancha.nombre}
              </option>
            ))}
          </select>
        </div>

        {/* Campo Categoría */}
        <div className="form-field">
          <label className="form-label">
            Categoría *
          </label>
          <select
            value={formData.categoria}
            onChange={(e) => handleInputChange('categoria', e.target.value)}
            className="form-select"
          >
            <option value="">Seleccionar categoría</option>
            <option value="Tercera">Tercera</option>
            <option value="Segunda">Segunda</option>
            <option value="Primera B">Primera B</option>
            <option value="Primera A">Primera A</option>
          </select>
        </div>

        {/* Campo Cantidad */}
        <div className="form-field">
          <label className="form-label">
            Cantidad de Jugadores *
          </label>
          <select
            value={formData.cantidad}
            onChange={(e) => handleInputChange('cantidad', e.target.value)}
            className="form-select"
          >
            <option value="">Seleccionar cantidad</option>
            <option value="4">4</option>
            <option value="5">5</option>
          </select>
        </div>

        {/* Mensaje de resultado */}
        {submitMessage && (
          <div className={`submit-message ${submitSuccess ? 'success' : 'error'}`}>
            <span className="icon">{submitSuccess ? '✅' : '❌'}</span>
            <span>{submitMessage}</span>
          </div>
        )}

        {/* Botón Submit */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className={`submit-button ${isSubmitting ? 'loading' : ''}`}
        >
          {isSubmitting ? 'Creando partido...' : 'Crear partido'}
        </button>
      </div>

      {/* Campos obligatorios */}
      <div className="required-fields">
        * Campos obligatorios
      </div>
    </div>
  );
};

export default CreateGame;