// components/CreateGame/CreateGame.jsx
import { useState, useEffect } from 'react';
import './CreateGame.css';
import { getCanchas } from '../../hooks/getCanchas';
import { createGame } from'../../hooks/createGame';

const POS_4 = ['saguero 1', 'delantero 1', 'saguero 2', 'delantero 2'];
const POS_5 = [...POS_4, 'medio'];

const CreateGame = ({ onClose, onCreated }) => {
  const [canchas, setCanchas] = useState([]);
  const [formData, setFormData] = useState({
    fecha: '',
    hora: '',
    cancha: '',
    categoria: '',
    cantidad: '',
    posicion: '',      // <-- NUEVO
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

  // Posiciones disponibles según cantidad
  const posicionesDisponibles = formData.cantidad === '5' ? POS_5
                              : formData.cantidad === '4' ? POS_4
                              : [];

  const handleInputChange = (field, value) => {
    setFormData(prev => {
      // si cambia cantidad y la posicion elegida ya no es válida, la reseteamos
      if (field === 'cantidad') {
        const nextPosiciones = value === '5' ? POS_5 : (value === '4' ? POS_4 : []);
        const posicionValida = nextPosiciones.includes(prev.posicion);
        return {
          ...prev,
          cantidad: value,
          posicion: posicionValida ? prev.posicion : '' // reset si no es válida
        };
      }
      return { ...prev, [field]: value };
    });
  };

  const validateForm = () => {
    if (!formData.fecha || !formData.hora || !formData.cancha || !formData.categoria || !formData.cantidad || !formData.posicion) {
      setSubmitMessage('Por favor completar todos los campos obligatorios para crear el partido.');
      setSubmitSuccess(false);
      return false;
    }

    // coherencia posicion-cantidad (evita "medio" con 4)
    if (formData.cantidad === '4' && formData.posicion === 'medio') {
      setSubmitMessage('La posición "medio" solo está disponible para partidos de 5 jugadores.');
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

    // posicion válida respecto de la cantidad seleccionada
    if (!posicionesDisponibles.includes(formData.posicion)) {
      setSubmitMessage('La posición elegida no es válida para la cantidad seleccionada.');
      setSubmitSuccess(false);
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    setSubmitMessage('');
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const canchaSeleccionada = canchas.find(c => c.id.toString() === formData.cancha);

      await createGame({
        fecha: formData.fecha,
        hora: formData.hora,
        cancha_id: Number(formData.cancha),   // <-- ahora se guarda
        nombre_cancha: canchaSeleccionada.nombre,
        categoria: formData.categoria,
        cantidad: formData.cantidad,
        posicion: formData.posicion          // <-- NUEVO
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
          cantidad: '',
          posicion: '',    // reset
        });
        onClose();
      }, 2000);

    } catch (error) {
      // Si llega a fallar por UNIQUE (posición ya ocupada), avisamos prolijo:
      const msg = (error?.message || '').toLowerCase().includes('duplicate key')
        ? 'La posición elegida ya fue tomada. Elegí otra posición.'
        : 'Ocurrió un error al crear el partido. Intente nuevamente.';
      setSubmitMessage(msg);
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
        {/* Fecha */}
        <div className="form-field">
          <label className="form-label">Fecha *</label>
          <input
            type="date"
            value={formData.fecha}
            min={formatFechaMinima()}
            onChange={(e) => handleInputChange('fecha', e.target.value)}
            className="form-input"
          />
        </div>

        {/* Hora */}
        <div className="form-field">
          <label className="form-label">Hora *</label>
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

        {/* Cancha */}
        <div className="form-field">
          <label className="form-label">Cancha *</label>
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

        {/* Categoría */}
        <div className="form-field">
          <label className="form-label">Categoría *</label>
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

        {/* Cantidad */}
        <div className="form-field">
          <label className="form-label">Cantidad de Jugadores *</label>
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

        {/* Posición a jugar */}
        <div className="form-field">
          <label className="form-label">Posición a jugar *</label>
          <select
            value={formData.posicion}
            onChange={(e) => handleInputChange('posicion', e.target.value)}
            className="form-select"
            disabled={!formData.cantidad}   // hasta que elija 4 o 5
          >
            <option value="">Seleccionar posición</option>
            {posicionesDisponibles.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        {/* Mensaje */}
        {submitMessage && (
          <div className={`submit-message ${submitSuccess ? 'success' : 'error'}`}>
            <span className="icon">{submitSuccess ? '✅' : '❌'}</span>
            <span>{submitMessage}</span>
          </div>
        )}

        {/* Submit */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className={`submit-button ${isSubmitting ? 'loading' : ''}`}
        >
          {isSubmitting ? 'Creando partido...' : 'Crear partido'}
        </button>
      </div>

      <div className="required-fields">
        * Campos obligatorios
      </div>
    </div>
  );
};

export default CreateGame;
