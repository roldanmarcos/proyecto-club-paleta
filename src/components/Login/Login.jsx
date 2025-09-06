import React, { useState, useEffect } from 'react';
import './Login.css';
import logo from '../../assets/clubpaleta.png';
import { supabase } from '../../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';


const Login = ({ onLogin, onNavigateToRegister, onForgotPassword }) => {

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberSession, setRememberSession] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loadingRole, setLoadingRole] = useState(false);
  const navigate = useNavigate();


  // Verificar sesión existente al cargar el componente
  useEffect(() => {
    checkSession();
    
    // Escuchar cambios en la autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        
        if (session?.user) {
          await handleUserSession(session.user);
        } else {
          setUser(null);
          setUserRole(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);


useEffect(() => {
  if (!loadingRole) {
    if (userRole === 'jugador') {
      navigate('/home-usuario');
    } else if (userRole === 'canchero') {
      navigate('/home-canchero');
    } else if (userRole === 'unknown') {
      setError('Tu cuenta no está vinculada como jugador ni canchero');
    }
  }
}, [userRole, loadingRole, navigate]);


  // Verificar sesión actual
  const checkSession = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Error checking session:', error);
        return;
      }
      
      if (session?.user) {
        await handleUserSession(session.user);
      }
    } catch (error) {
      console.error('Error in checkSession:', error);
    }
  };

  // Manejar datos del usuario logueado y determinar su rol
  const handleUserSession = async (authUser) => {
    setLoadingRole(true);
    
    try {
      setUser(authUser);
      
      // Verificar si es jugador
      const { data: jugadorData, error: jugadorError } = await supabase
        .from('jugadores')
        .select('*')
        .eq('user_id', authUser.id)
        .single();

      if (jugadorError && jugadorError.code !== 'PGRST116') {
        // PGRST116 es "not found", otros errores sí son problemáticos
        console.error('Error fetching jugador:', jugadorError);
      }

      if (jugadorData) {
        setUserRole('jugador');
        console.log('Usuario identificado como jugador:', jugadorData);
        return;
      }

      // Verificar si es canchero
      const { data: cancheroData, error: cancheroError } = await supabase
        .from('cancheros')
        .select('*')
        .eq('user_id', authUser.id)
        .single();

      if (cancheroError && cancheroError.code !== 'PGRST116') {
        console.error('Error fetching canchero:', cancheroError);
      }

      if (cancheroData) {
        setUserRole('canchero');
        console.log('Usuario identificado como canchero:', cancheroData);
        return;
      }

      // Si no se encuentra en ninguna tabla
      console.warn('Usuario no encontrado en tablas de jugadores ni cancheros');
      setUserRole('unknown');

    } catch (error) {
      console.error('Error in handleUserSession:', error);
      setUserRole('unknown');
    } finally {
      setLoadingRole(false);
    }
  };

  // Función de login integrada con Supabase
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

      // Intentar login con Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password: password,
      });

      if (authError) {
        console.error('Auth error:', authError);
        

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

      console.log('Login exitoso:', authData.user.email);

      // El handleUserSession se ejecutará automáticamente por el listener
      // de onAuthStateChange, no necesitamos llamarlo aquí

      // Limpiar campos solo si el login fue exitoso
      setEmail('');
      setPassword('');
      setRememberSession(false);

      // Llamar callback padre si existe
      if (onLogin) {
        onLogin({ 
          user: authData.user, 
          email: authData.user.email, 
          rememberSession 
        });
      }

    } catch (err) {
      console.error('Unexpected error during login:', err);
      setError('Error inesperado. Por favor intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  // Función para recuperar contraseña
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

    // Llamar callback original si existe
    if (onForgotPassword) {
      onForgotPassword();
    }
  };

  // Función para cerrar sesión
  const handleLogout = async () => {
    setLoading(true);
    
    try {
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('Error signing out:', error);
        setError('Error al cerrar sesión');
      } else {
        console.log('Sesión cerrada exitosamente');
        // Limpiar estados locales
        setUser(null);
        setUserRole(null);
        setEmail('');
        setPassword('');
        setError('');
      }
    } catch (error) {
      console.error('Unexpected error during logout:', error);
      setError('Error inesperado al cerrar sesión');
    } finally {
      setLoading(false);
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
                onClick={onNavigateToRegister}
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