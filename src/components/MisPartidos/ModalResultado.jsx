import React, { useState } from 'react';
import { supabase } from "../../lib/supabaseClient";
import './ModalResultado.css';

const ModalResultado = ({ partido, onClose, onSaved }) => {
  const [score1, setScore1] = useState('');
  const [score2, setScore2] = useState('');
  
  // <-- Inspirado en tu manejo de estados de envío
  const [isSaving, setIsSaving] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleGuardar = async () => {
    setSubmitMessage('');
    if (score1 === '' || score2 === '') {
      setSubmitMessage('Por favor, ingresá ambos resultados.');
      setSubmitSuccess(false);
      return;
    }
    
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('partidos')
        .update({
          resultado_equipo1: parseInt(score1),
          resultado_equipo2: parseInt(score2),
        })
        .eq('id', partido.id);

      if (error) throw error;

      setSubmitMessage("Resultado cargado correctamente.");
      setSubmitSuccess(true);
      
      // Llamamos a la función del padre después de un delay para que el usuario vea el mensaje
      setTimeout(() => {
        onSaved();
      }, 1500);

    } catch (error) {
      setSubmitMessage('No se pudo guardar el resultado. Inténtalo nuevamente.');
      setSubmitSuccess(false);
    } finally {
      // Dejamos que el usuario vea el mensaje, no reseteamos isSaving inmediatamente
      // a menos que queramos permitir reintentos.
      if (!submitSuccess) {
        setIsSaving(false);
      }
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>Cargar resultado del partido</h2>
        
        <div className="scores-container">
            <div className="team-score">
                <label>EQUIPO 1</label>
                <input
                    type="number"
                    min="0"
                    value={score1}
                    onChange={(e) => setScore1(e.target.value)}
                    className="score-input"
                />
            </div>
            <div className="separator"></div>
            <div className="team-score">
                <label>EQUIPO 2</label>
                <input
                    type="number"
                    min="0"
                    value={score2}
                    onChange={(e) => setScore2(e.target.value)}
                    className="score-input"
                />
            </div>
        </div>

        {/* <-- Inspirado en tu manejo de mensajes de feedback */}
        {submitMessage && (
          <div className={`submit-message ${submitSuccess ? 'success' : 'error'}`}>
            <span>{submitMessage}</span>
          </div>
        )}

        <div className="modal-actions">
          <button onClick={handleGuardar} className="btn-guardar" disabled={isSaving}>
            {isSaving ? 'Guardando...' : 'Guardar'}
          </button>
          <button onClick={onClose} className="btn-cancelar" disabled={isSaving}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalResultado;