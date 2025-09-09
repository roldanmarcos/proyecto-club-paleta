import { useState } from 'react';
import './CreateGame.css';

const CreateGame = () => {
  const [formData, setFormData] = useState({
    fecha: '',
    hora: '',
    cancha: '',
    categoria: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const canchas = [
    { id: 1, nombre: 'Cancha Central' },
    { id: 2, nombre: 'Cancha Norte' },
    { id: 3, nombre: 'Cancha Sur' },
    { id: 4, nombre: 'Cancha Este' },
    { id: 5, nombre: 'Cancha Oeste' }
  ];

  const categorias = [
    { id: 1, nombre: 'Principiante' },
    { id: 2, nombre: 'Intermedio' },
    { id: 3, nombre: 'Avanzado' },
    { id: 4, nombre: 'Profesional' }
  ];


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
    
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fecha) newErrors.fecha = 'Campo obligatorio';
    if (!formData.hora) newErrors.hora = 'Campo obligatorio';
    if (!formData.cancha) newErrors.cancha = 'Campo obligatorio';
    if (!formData.categoria) newErrors.categoria = 'Campo obligatorio';

    if (Object.keys(newErrors).length > 0) {
      setSubmitMessage('Por favor completar todos los campos obligatorios para crear el partido.');
      setSubmitSuccess(false);
      setErrors(newErrors);
      return false;
    }

    const fechaHoraSeleccionada = new Date(`${formData.fecha}T${formData.hora}`);
    const ahora = new Date();
    const unaHoraMasTarde = new Date(ahora.getTime() + 60 * 60 * 1000);

    if (fechaHoraSeleccionada <= unaHoraMasTarde) {
      setSubmitMessage('La fecha y hora del partido deben ser futuras.');
      setSubmitSuccess(false);
      newErrors.fecha = 'Fecha/hora inválida';
      newErrors.hora = 'Fecha/hora inválida';
      setErrors(newErrors);
      return false;
    }

    const canchaValida = canchas.some(c => c.id.toString() === formData.cancha);
    if (!canchaValida) {
      setSubmitMessage('La cancha seleccionada no está disponible.');
      setSubmitSuccess(false);
      newErrors.cancha = 'Cancha inválida';
      setErrors(newErrors);
      return false;
    }

    const categoriaValida = categorias.some(c => c.id.toString() === formData.categoria);
    if (!categoriaValida) {
      setSubmitMessage('La categoría seleccionada no está disponible.');
      setSubmitSuccess(false);
      newErrors.categoria = 'Categoría inválida';
      setErrors(newErrors);
      return false;
    }

    setErrors({});
    return true;
  };

  const handleSubmit = async () => {
    setSubmitMessage('');
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const partidoCreado = {
        id: Date.now(),
        fecha: formData.fecha,
        hora: formData.hora,
        cancha: canchas.find(c => c.id.toString() === formData.cancha)?.nombre,
        categoria: categorias.find(c => c.id.toString() === formData.categoria)?.nombre,
        estado: 'Abierto',
        fechaCreacion: new Date().toISOString()
      };

      console.log('Partido creado:', partidoCreado);

      setSubmitMessage('El partido fue creado exitosamente y ya está disponible para que otros jugadores se unan.');
      setSubmitSuccess(true);
      
      setFormData({
        fecha: '',
        hora: '',
        cancha: '',
        categoria: ''
      });

      setTimeout(() => {
        setSubmitMessage('Redirigiendo al home del jugador...');
      }, 3000);

    } catch (error) {
      setSubmitMessage('Ocurrió un error al crear el partido. Intente nuevamente.');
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
            <span className="icon">📅</span>
            Fecha *
          </label>
          <input
            type="date"
            value={formData.fecha}
            min={formatFechaMinima()}
            onChange={(e) => handleInputChange('fecha', e.target.value)}
            className={`form-input ${errors.fecha ? 'error' : ''}`}
          />
          {errors.fecha && (
            <p className="error-message">{errors.fecha}</p>
          )}
        </div>

        {/* Campo Hora */}
        <div className="form-field">
          <label className="form-label">
            <span className="icon">🕐</span>
            Hora *
          </label>
          <select
            value={formData.hora}
            onChange={(e) => handleInputChange('hora', e.target.value)}
            className={`form-select ${errors.hora ? 'error' : ''}`}
          >
            <option value="">Seleccionar hora</option>
            {horasDisponibles.map(hora => (
              <option key={hora} value={hora}>{hora}</option>
            ))}
          </select>
          {errors.hora && (
            <p className="error-message">{errors.hora}</p>
          )}
        </div>

        {/* Campo Cancha */}
        <div className="form-field">
          <label className="form-label">
            <span className="icon">📍</span>
            Cancha *
          </label>
          <select
            value={formData.cancha}
            onChange={(e) => handleInputChange('cancha', e.target.value)}
            className={`form-select ${errors.cancha ? 'error' : ''}`}
          >
            <option value="">Seleccionar cancha</option>
            {canchas.map(cancha => (
              <option key={cancha.id} value={cancha.id}>{cancha.nombre}</option>
            ))}
          </select>
          {errors.cancha && (
            <p className="error-message">{errors.cancha}</p>
          )}
        </div>

        {/* Campo Categoría */}
        <div className="form-field">
          <label className="form-label">
            <span className="icon">🏆</span>
            Categoría *
          </label>
          <select
            value={formData.categoria}
            onChange={(e) => handleInputChange('categoria', e.target.value)}
            className={`form-select ${errors.categoria ? 'error' : ''}`}
          >
            <option value="">Seleccionar categoría</option>
            {categorias.map(categoria => (
              <option key={categoria.id} value={categoria.id}>{categoria.nombre}</option>
            ))}
          </select>
          {errors.categoria && (
            <p className="error-message">{errors.categoria}</p>
          )}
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