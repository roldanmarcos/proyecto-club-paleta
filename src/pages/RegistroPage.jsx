import React, { useState, useEffect } from "react";
import {
  AlertCircleIcon,
  CheckCircleIcon,
  LockIcon,
  MailIcon,
  MapPinIcon,
  UserIcon,
} from "./constants";
import { useRegisterCanchero } from "../hooks/useRegisterCanchero";
import { useRegisterJugador } from "../hooks/useRegisterJugador";
import "../styles/RegistroPage.css";
import { useNavigate } from "react-router-dom";
import { supabase } from '../lib/supabaseClient';

const RegistroPage = () => {
	const [tipoUsuario, setTipoUsuario] = useState("");
	const [formData, setFormData] = useState({
		nombre: "",
		apellido: "",
		email: "",
		contraseña: "",
		// Campos específicos de jugador
		esPrincipiante: null,
		cancha: "",
		categoria: "",
		// Campos específicos de canchero
		nombreCancha: "",
		zona: "",
		direccion: "",
	});
	const [errores, setErrores] = useState({});
	const [mensaje, setMensaje] = useState("");
	const [tipoMensaje, setTipoMensaje] = useState(""); // 'success' o 'error'
	const navigate = useNavigate();
	const [canchasDisponibles, setCanchasDisponibles] = useState([]);
  	const [loading, setLoading] = useState(true);


	// Hook para registro de canchero
	const {
		register: registerCanchero,
		loading: loadingCanchero,
		error: errorCanchero,
		success: successCanchero,
	} = useRegisterCanchero();

	// Hook para registro de jugador
	const {
		register: registerJugador,
		loading: loadingJugador,
		error: errorJugador,
		success: successJugador,
	} = useRegisterJugador();

 useEffect(() => {
    fetchCanchas();
  }, []);

  const fetchCanchas = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('cancheros')
        .select('nombre_cancha')
        .order('nombre_cancha', { ascending: true });

      if (error) throw error;
      
      // Extraer solo los nombres de las canchas en un array
      const nombres = data.map(cancha => cancha.nombre_cancha);
      setCanchasDisponibles(nombres);
    } catch (error) {
      console.error('Error fetching canchas:', error);
      setCanchasDisponibles([]);
    } finally {
      setLoading(false);
    }
  };

	const emailsExistentes = [
		"juan@email.com",
		"maria@email.com",
		"admin@cancha.com",
	];

	const handleInputChange = (e) => {
		const { name, value } = e.target;
		setFormData((prev) => ({
			...prev,
			[name]: value,
		}));

		// Limpiar error específico cuando el usuario empiece a escribir
		if (errores[name]) {
			setErrores((prev) => ({
				...prev,
				[name]: "",
			}));
		}
		setMensaje("");
	};

	const handleTipoChange = (tipo) => {
		setTipoUsuario(tipo);
		setFormData({
			nombre: "",
			apellido: "",
			email: "",
			contraseña: "",
			esPrincipiante: null,
			cancha: "",
			categoria: "",
			nombreCancha: "",
			zona: "",
			direccion: "",
		});
		setErrores({});
		setMensaje("");
	};

	const handlePrincipianteChange = (esPrincipiante) => {
		setFormData((prev) => ({
			...prev,
			esPrincipiante,
			categoria: esPrincipiante ? "Tercera" : "",
			cancha: esPrincipiante ? "" : prev.cancha,
		}));
	};

	const validarEmail = (email) => {
		const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		return regex.test(email);
	};

	const validarContraseña = (contraseña) => {
		if (contraseña.length < 8) return false;
		const tieneLetras = /[a-zA-Z]/.test(contraseña);
		const tieneNumeros = /\d/.test(contraseña);
		return tieneLetras && tieneNumeros;
	};

	const validarFormulario = () => {
		const nuevosErrores = {};

		// Validaciones comunes
		if (!formData.nombre.trim()) nuevosErrores.nombre = "Nombre es obligatorio";
		if (!formData.apellido.trim())
			nuevosErrores.apellido = "Apellido es obligatorio";
		if (!formData.email.trim()) {
			nuevosErrores.email = "Email es obligatorio";
		} else if (!validarEmail(formData.email)) {
			nuevosErrores.email = "Email no tiene formato válido";
		} else if (emailsExistentes.includes(formData.email)) {
			nuevosErrores.email =
				"El email ingresado ya está en uso. Pruebe con otro o inicie sesión";
    }

    if (!formData.contraseña) {
      nuevosErrores.contraseña = "Contraseña es obligatoria";
    } else if (!validarContraseña(formData.contraseña)) {
      nuevosErrores.contraseña =
				"La contraseña debe tener mínimo 8 caracteres, letras y números";
    }

    // Validaciones específicas por tipo
    if (tipoUsuario === "jugador") {
      if (formData.esPrincipiante === null) {
        nuevosErrores.esPrincipiante = "Debe indicar si es principiante";
      }

      if (formData.esPrincipiante === false) {
        if (!formData.cancha)
          nuevosErrores.cancha = "Debe seleccionar una cancha";
        if (!formData.categoria)
          nuevosErrores.categoria = "Debe seleccionar una categoría";
      }
    }

    if (tipoUsuario === "canchero") {
      if (!formData.nombreCancha.trim())
        nuevosErrores.nombreCancha = "Nombre de la cancha es obligatorio";
      if (!formData.zona.trim()) nuevosErrores.zona = "Zona es obligatoria";
      if (!formData.direccion.trim())
        nuevosErrores.direccion = "Dirección es obligatoria";
    }

    return nuevosErrores;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nuevosErrores = validarFormulario();

    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores);

      // Mostrar mensaje específico según el error
      if (
        tipoUsuario === "jugador" &&
				formData.esPrincipiante === false &&
				(!formData.cancha || !formData.categoria)
      ) {
        setMensaje(
          "Debe seleccionar una cancha y una categoría para continuar"
        );
        setTipoMensaje("error");
      } else {
        setMensaje("Por favor completar todos los campos obligatorios");
        setTipoMensaje("error");
      }
      return;
    }

    try {
      if (tipoUsuario === "jugador") {
        // Usar el hook para registrar jugador
        const result = await registerJugador({
          nombre: formData.nombre,
          apellido: formData.apellido,
          email: formData.email,
          contrasena: formData.contraseña,
          categoria: formData.categoria,
          cancha_validacion: formData.cancha || null, // Para principiantes puede ser null
        });

        if (result.success) {
          setMensaje(
            "Tu registro fue exitoso. Revisa tu email para confirmar tu cuenta"
          );
          setTipoMensaje("success");

          // Limpiar formulario después del registro exitoso
          setFormData({
            nombre: "",
            apellido: "",
            email: "",
            contraseña: "",
            esPrincipiante: null,
            cancha: "",
            categoria: "",
            nombreCancha: "",
            zona: "",
            direccion: "",
          });

          // Simular redirección después de 3 segundos
          setTimeout(() => {
            navigate("/");
          }, 3000);
        } else {
          setMensaje(
            result.error || "Ocurrió un error al registrar el jugador"
          );
          setTipoMensaje("error");
        }
      } else if (tipoUsuario === "canchero") {
        // Usar el hook para registrar canchero
        const result = await registerCanchero({
          nombre: formData.nombre,
          apellido: formData.apellido,
          email: formData.email,
          contrasena: formData.contraseña,
          nombre_cancha: formData.nombreCancha,
          zona: formData.zona,
          direccion: formData.direccion,
        });

        if (result.success) {
          setMensaje(
            "Tu registro fue exitoso. Revisa tu email para confirmar tu cuenta"
          );
          setTipoMensaje("success");

          // Limpiar formulario después del registro exitoso
          setFormData({
            nombre: "",
            apellido: "",
            email: "",
            contraseña: "",
            esPrincipiante: null,
            cancha: "",
            categoria: "",
            nombreCancha: "",
            zona: "",
            direccion: "",
          });

          // Simular redirección después de 3 segundos
          setTimeout(() => {
            navigate("/");
          }, 3000);
        } else {
          setMensaje(
            result.error || "Ocurrió un error al registrar el canchero"
          );
          setTipoMensaje("error");
        }
      }
    } catch (error) {
      setMensaje("Ocurrió un error inesperado al registrar. Intente de nuevo");
      setTipoMensaje("error");
    }
  };

  // Mostrar errores del hook de canchero si existen
  React.useEffect(() => {
    if (errorCanchero) {
      setMensaje(errorCanchero);
      setTipoMensaje("error");
    }
  }, [errorCanchero]);

  // Mostrar éxito del hook de canchero si existe
  React.useEffect(() => {
    if (successCanchero) {
      setMensaje(
        "Tu registro fue exitoso. Revisa tu email para confirmar tu cuenta"
      );
      setTipoMensaje("success");
    }
  }, [successCanchero]);

  // Mostrar errores del hook de jugador si existen
  React.useEffect(() => {
    if (errorJugador) {
      setMensaje(errorJugador);
      setTipoMensaje("error");
    }
  }, [errorJugador]);

  // Mostrar éxito del hook de jugador si existe
  React.useEffect(() => {
    if (successJugador) {
      setMensaje(
        "Tu registro fue exitoso. Revisa tu email para confirmar tu cuenta"
      );
      setTipoMensaje("success");
    }
  }, [successJugador]);

  return (
    <div className="registro-container">
      <div className="registro-card">
        <div className="registro-header">
          <h1 className="registro-title">Registro</h1>
          <p className="registro-subtitle">Creá tu cuenta para comenzar</p>
        </div>

        {!tipoUsuario && (
          <div className="tipo-usuario-container">
            <h2 className="tipo-usuario-title">
							¿Qué tipo de cuenta querés crear?
            </h2>

            <button
              onClick={() => handleTipoChange("jugador")}
              className="tipo-usuario-btn jugador"
            >
              <UserIcon size={24} color="#16a34a" />
              <span className="tipo-usuario-btn-text">Soy Jugador</span>
            </button>

            <button
              onClick={() => handleTipoChange("canchero")}
              className="tipo-usuario-btn canchero"
            >
              <MapPinIcon size={24} color="#2563eb" />
              <span className="tipo-usuario-btn-text">Soy Canchero</span>
            </button>
          </div>
        )}

        {tipoUsuario && (
          <div className="formulario-container">
            <div className="formulario-header">
              <h2 className="formulario-title">
								Registro de {tipoUsuario === "jugador" ? "Jugador" : "Canchero"}
              </h2>
              <button
                type="button"
                onClick={() => handleTipoChange("")}
                className="cambiar-btn"
              >
								Cambiar
              </button>
            </div>

            {/* Campos comunes */}
            <div className="campos-grid">
              <div>
                <label className="campo-label">Nombre *</label>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleInputChange}
                  className={`campo-input ${errores.nombre ? "error" : ""}`}
                />
                {errores.nombre && (
                  <p className="campo-error">{errores.nombre}</p>
                )}
              </div>

              <div>
                <label className="campo-label">Apellido *</label>
                <input
                  type="text"
                  name="apellido"
                  value={formData.apellido}
                  onChange={handleInputChange}
                  className={`campo-input ${errores.apellido ? "error" : ""}`}
                />
                {errores.apellido && (
                  <p className="campo-error">{errores.apellido}</p>
                )}
              </div>
            </div>

            <div>
              <label className="campo-label">
                <MailIcon size={16} className="campo-label-icon" />
								Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`campo-input ${errores.email ? "error" : ""}`}
              />
              {errores.email && <p className="campo-error">{errores.email}</p>}
            </div>

            <div>
              <label className="campo-label">
                <LockIcon size={16} className="campo-label-icon" />
								Contraseña *
              </label>
              <input
                type="password"
                name="contraseña"
                value={formData.contraseña}
                onChange={handleInputChange}
                placeholder="Mínimo 8 caracteres, letras y números"
                className={`campo-input ${errores.contraseña ? "error" : ""}`}
              />
              {errores.contraseña && (
                <p className="campo-error">{errores.contraseña}</p>
              )}
            </div>

            {/* Campos específicos de Jugador */}
            {tipoUsuario === "jugador" && (
              <>
                <div>
                  <label className="campo-label">¿Sos principiante? *</label>
                  <div className="principiante-container">
                    <button
                      type="button"
                      onClick={() => handlePrincipianteChange(true)}
                      className={`principiante-btn ${
                        formData.esPrincipiante === true ? "selected" : ""
                      }`}
                    >
											Sí
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePrincipianteChange(false)}
                      className={`principiante-btn ${
                        formData.esPrincipiante === false ? "selected" : ""
                      }`}
                    >
											No
                    </button>
                  </div>
                  {errores.esPrincipiante && (
                    <p className="campo-error">{errores.esPrincipiante}</p>
                  )}
                </div>

                {formData.esPrincipiante === false && (
                  <>
                    <div>
                      <label className="campo-label">Cancha *</label>
                      <select
                        name="cancha"
                        value={formData.cancha}
                        onChange={handleInputChange}
                        className={`campo-select ${
                          errores.cancha ? "error" : ""
                        }`}
                      >
                        <option value="">Seleccionar cancha</option>
                        {canchasDisponibles.map((cancha) => (
                          <option key={cancha} value={cancha}>
                            {cancha}
                          </option>
                        ))}
                      </select>
                      {errores.cancha && (
                        <p className="campo-error">{errores.cancha}</p>
                      )}
                    </div>

                    <div>
                      <label className="campo-label">Categoría *</label>
                      <select
                        name="categoria"
                        value={formData.categoria}
                        onChange={handleInputChange}
                        disabled={!formData.cancha}
                        className={`campo-select ${
                          errores.categoria ? "error" : ""
                        } ${!formData.cancha ? "disabled" : ""}`}
                      >
                        <option value="">Seleccionar categoría</option>
                        <option value="Tercera">Tercera</option>
                        <option value="Segunda">Segunda</option>
                        <option value="Primera B">Primera B</option>
                        <option value="Primera A">Primera A</option>
                      </select>
                      {errores.categoria && (
                        <p className="campo-error">{errores.categoria}</p>
                      )}
                    </div>
                  </>
                )}

                {formData.esPrincipiante === true && (
                  <div>
                    <label className="campo-label">Categoría</label>
                    <input
                      type="text"
                      value="Tercera"
                      disabled
                      className="campo-input disabled"
                    />
                    <p className="campo-ayuda">
											Asignada automáticamente para principiantes
                    </p>
                  </div>
                )}
              </>
            )}

            {/* Campos específicos de Canchero */}
            {tipoUsuario === "canchero" && (
              <>
                <div>
                  <label className="campo-label">Nombre de la cancha *</label>
                  <input
                    type="text"
                    name="nombreCancha"
                    value={formData.nombreCancha}
                    onChange={handleInputChange}
                    className={`campo-input ${
                      errores.nombreCancha ? "error" : ""
                    }`}
                  />
                  {errores.nombreCancha && (
                    <p className="campo-error">{errores.nombreCancha}</p>
                  )}
                </div>

                <div>
                  <label className="campo-label">
										Zona (Barrio/Localidad) *
                  </label>
                  <input
                    type="text"
                    name="zona"
                    value={formData.zona}
                    onChange={handleInputChange}
                    className={`campo-input ${errores.zona ? "error" : ""}`}
                  />
                  {errores.zona && (
                    <p className="campo-error">{errores.zona}</p>
                  )}
                </div>

                <div>
                  <label className="campo-label">Dirección *</label>
                  <input
                    type="text"
                    name="direccion"
                    value={formData.direccion}
                    onChange={handleInputChange}
                    className={`campo-input ${
                      errores.direccion ? "error" : ""
                    }`}
                  />
                  {errores.direccion && (
                    <p className="campo-error">{errores.direccion}</p>
                  )}
                </div>
              </>
            )}

            {/* Mensajes */}
            {mensaje && (
              <div className={`mensaje ${tipoMensaje}`}>
                {tipoMensaje === "success" ? (
                  <CheckCircleIcon size={20} />
                ) : (
                  <AlertCircleIcon size={20} />
                )}
                <span className="mensaje-texto">{mensaje}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleSubmit}
              disabled={loadingCanchero || loadingJugador}
              className="submit-btn"
            >
              {loadingCanchero || loadingJugador
                ? "Registrando..."
                : "Registrarme"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RegistroPage;
