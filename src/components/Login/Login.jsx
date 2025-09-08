import React, { useState } from 'react';
import './Login.css';
import logo from '../../assets/clubpaleta.png';
import { supabase } from '../../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';

const ROUTES = {
  usuario: "/home-usuario",
  canchero: "/home-canchero",
  login: "/login"
};

const Login = ({ onLogin, onNavigateToRegister, onForgotPassword }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberSession, setRememberSession] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const goToRegisterPage = async (e) => {
    navigate("/registro")
  }
  // Función de login
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (!email || !password) {
        setError('Por favor completá todos los campos');
        return;
      }

      if (!email.includes('@')) {
        setError('Por favor ingresá un email válido');
        return;
      }

      console.log('Intentando login con:', email);

      const { data: authData, error: authError } = await supabase.auth.signInWithPassword(
        {
          email: email.trim().toLowerCase(),
          password: password,
        },
        {
          persistSession: rememberSession
        }
      );

      if (authError) {
        console.error('Auth error:', authError);
        setPassword(''); // limpiar password por seguridad
        switch (authError.message) {
          case 'Invalid login credentials':
            setError('Usuario o contraseña inválidos');
            break;
          case 'Email not confirmed':
            setError('Por favor verifica tu email antes de iniciar sesión');
            break;
          case 'Too many requests':
            setError('Demasiados intentos. Espera unos minutos e intenta nuevamente');
            break;
          default:
            setError('Usuario o contraseña inválidos');
        }
        return;
      }

      console.log('Login exitoso para:', authData.user.email);
      console.log('User ID:', authData.user.id);

      await checkUserRoleAndNavigate(authData.user.id);

    } catch (err) {
      console.error('Error inesperado:', err);
      setError('Error inesperado. Por favor intenta nuevamente.');
    } finally {
      setLoading(false); 
    }
  };

  // verificacion de rol
  const checkUserRoleAndNavigate = async (userId) => {
    try {
      console.log('Verificando rol para user_id:', userId);

      const { data: jugadorData } = await supabase
        .from('jugadores')
        .select('id, nombre, email')
        .eq('user_id', userId)
        .maybeSingle();

      if (jugadorData) {
        console.log('Usuario es JUGADOR');
        navigate(ROUTES.usuario);
        return;
      }

      const { data: cancheroData } = await supabase
        .from('cancheros')
        .select('id, nombre, email')
        .eq('user_id', userId)
        .maybeSingle();

      if (cancheroData) {
        console.log('Usuario es CANCHERO');
        navigate(ROUTES.canchero);
        return;
      }

      console.warn('Usuario no encontrado en ninguna tabla');
      setError('Tu cuenta no está vinculada como jugador ni canchero');

    } catch (error) {
      console.error('Error verificando rol:', error);
      setError('Error al verificar tu rol de usuario');
    }
  };


  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setError('Por favor ingresa tu email para recuperar la contraseña');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim().toLowerCase(),
        {
          redirectTo: `${window.location.origin}/reset-password`,
        }
      );

      if (error) {
        console.error('Password reset error:', error);
        setError('Error al enviar email de recuperación');
      } else {
        alert('Se ha enviado un email para recuperar tu contraseña. Revisa tu bandeja de entrada.');
        setError('');
      }
    } catch (error) {
      console.error('Unexpected error in password reset:', error);
      setError('Error al recuperar contraseña');
    } finally {
      setLoading(false);
    }

    if (onForgotPassword) {
      onForgotPassword();
    }
  };

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="logo-section">
          <img src={logo} alt="Club Paleta" className="logo" />
        </div>
      </div>
    
      <div className="login-content">
        <div className="login-card">
          <form onSubmit={handleLogin} className="login-form">
            <div className="input-group">
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="login-input"
                required
                disabled={loading}
                autoComplete="email"
              />
            </div>

            <div className="input-group">
              <input
                type="password"
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="login-input"
                required
                disabled={loading}
                autoComplete="current-password"
              />
            </div>

            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberSession}
                  onChange={(e) => setRememberSession(e.target.checked)}
                  className="checkbox-input"
                  disabled={loading}
                />
                <span className="checkmark"></span>
                Guardar sesión
              </label>
            </div>

            {error && <div className="error-message">{error}</div>}

            <button 
              type="submit" 
              className="login-button"
              disabled={loading}
            >
              {loading ? 'iniciando...' : 'iniciar sesión'}
            </button>

            <div className="form-links">
              <button
                type="button"
                onClick={handleForgotPassword}
                className="link-button forgot-password"
                disabled={loading}
              >
                recuperar contraseña
              </button>
              
              <button
                type="button"
                onClick={goToRegisterPage}
                className="link-button register-button"
                disabled={loading}
              >
                Registrarse
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
