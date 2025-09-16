import { useState, useEffect } from 'react';
import './HomeUsuario.css';
import logo from '../../assets/clubpaleta-logoWhite.png';
import logoUsuario from '../../assets/usuario.png';
import { usePartidos } from '../../hooks/usePartidos'; 
import { supabase } from '../../lib/supabaseClient';
import CreateGame from '../CreateGame/CreateGame';

const HomeUsuario = () => {
  
  const [jugadorId, setJugadorId] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [userError, setUserError] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const fetchJugadorId = async () => {
      try {
        setLoadingUser(true);
        setUserError(null);
        
        // Intentar obtener la sesión actual
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          console.error("Error obteniendo sesión:", sessionError);
          throw sessionError;
        }

        if (!session?.user) {
          // Si no hay sesión, intentar getUser()
          const { data: { user }, error: userError } = await supabase.auth.getUser();
          
          if (userError) {
            console.error("Error obteniendo usuario:", userError);
            throw userError;
          }
          
          if (!user) {
            throw new Error("No hay usuario autenticado");
          }
          
          // Usamos el usuario de getUser()
          await buscarJugador(user.id);
        } else {
          // Usamos el usuario de la sesión
          await buscarJugador(session.user.id);
        }
        
      } catch (err) {
        console.error("Error completo:", err);
        setUserError(err.message);
      } finally {
        setLoadingUser(false);
      }
    };

    const buscarJugador = async (userId) => {
      
      const { data: jugador, error: jugadorError } = await supabase
        .from("jugadores")
        .select("id")
        .eq("user_id", userId)
        .single();

      if (jugadorError) {
        console.error("Error buscando jugador:", jugadorError);
        throw new Error(`No se encontró jugador para el usuario: ${jugadorError.message}`);
      }

      if (!jugador) {
        throw new Error("No se encontró jugador asociado al usuario");
      }

      setJugadorId(jugador.id);
    };

    fetchJugadorId();
  }, []);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      
      if (event === 'SIGNED_OUT') {
        setJugadorId(null);
        setLoadingUser(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const { partidos, loading, error, refetch } = usePartidos(jugadorId, true);
  const [expandedId, setExpandedId] = useState(null);

  const toggleExpansion = (id) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  // Si todavía no resolvimos el usuario
  if (loadingUser) {
    return <div>Cargando usuario...</div>;
  }

  if (!jugadorId) {
    return <div>No se encontró jugador asociado al usuario.</div>;
  }

  // Función para ordenar partidos por fecha y hora
  const partidosOrdenados = partidos.sort((a, b) => {
    const fechaHoraA = new Date(`${a.fecha}T${a.hora}`);
    const fechaHoraB = new Date(`${b.fecha}T${b.hora}`);
    return fechaHoraA - fechaHoraB;
  });

  return (
    <div className="page-container">
      <div className="header">
        <div className="profile-icon">
          <img src={logoUsuario} alt="Logo Usuario" className="profile-icon" />
        </div>
        
        <div className="logo">
          <img src={logo} alt="Club Paleta" className="logo" />
        </div>

        <div className="spacer"></div>
      </div>

      <div className="main-content">
        <div className="partidos-container">
          <div className="partidos-wrapper">
            <div className="partidos-list">
              {loading ? (
                <div className="loading">Cargando partidos...</div>
              ) : error ? (
                <div className="error">
                  Error: {error}
                  <button onClick={refetch} className="retry-button">
                    Reintentar
                  </button>
                </div>
              ) : partidosOrdenados.length > 0 ? (
                partidosOrdenados.map((partido) => {
                  const isExpanded = expandedId === partido.id;
                  
                  return (
                    <div key={partido.id} className="match-item">
                      <div 
                        className="match-main-row"
                        onClick={() => toggleExpansion(partido.id)}
                      >
                        <div className="match-info">
                          <div className="lugar">{partido.lugar}</div>
                          <div className="fecha">{partido.fecha}</div>
                          <div className="hora">{partido.hora}</div>
                          <div className="jugadores">
                            {partido.jugadores.anotados}/{partido.jugadores.total}
                          </div>
                          {/* Indicador si es tu propio partido */}
                          {partido.esPropio && (
                            <div className="mi-partido-tooltip">
                              <span role="img" aria-label="Usuario">👤</span>
                            </div>
                          )}
                        </div>
                        <div className={`expand-icon ${isExpanded ? 'expanded' : ''}`}>+</div>
                      </div>

                      {isExpanded && (
                        <div className="match-expanded-content">
                          <div className="expanded-info-grid">
                            <div className="info-item">
                              <strong>📅 Fecha:</strong>
                              <div>{partido.fecha}</div>
                            </div>
                            
                            <div className="info-item">
                              <strong>⏰ Hora:</strong>
                              <div>{partido.hora}</div>
                            </div>
                            
                            <div className="info-item">
                              <strong>🏆 Categoría:</strong>
                              <div>{partido.categoria || 'General'}</div>
                            </div>
                            
                            <div className="info-item">
                              <strong>👥 Jugadores:</strong>
                              <div>{partido.jugadores.anotados}/{partido.jugadores.total} confirmados</div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="no-partidos">
                  No hay partidos disponibles por ahora.
                </div>
              )}
            </div>
            {partidosOrdenados.length > 5 && (
              <div className="scroll-indicator">
                Desliza para ver más partidos
              </div>
            )}
          </div>
        </div>

        <div className="buttons-container">
          <button
            className="action-button crear-partido"
            onClick={() => setShowModal(true)}
          >
            Crear partido
          </button>

          <button className="action-button mis-partidos">
            Mis partidos
          </button>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button
              className="close-button"
              onClick={() => setShowModal(false)}
            >
              ✖
            </button>
            <CreateGame onClose={() => {
          setShowModal(false);
          refetch();              // 🔁 refresca la lista al cerrar
        }}
        onCreated={() => refetch()} />
          </div>
        </div>
      )}
    </div>
  );
};

export default HomeUsuario;