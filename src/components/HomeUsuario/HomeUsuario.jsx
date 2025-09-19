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
  const [solicitudesPendientes, setSolicitudesPendientes] = useState({});
  const [loadingSolicitudes, setLoadingSolicitudes] = useState({});
  const [direccionesCanchas, setDireccionesCanchas] = useState({});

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

  // Función para cargar dirección de una cancha específica
  const cargarDireccionCancha = async (nombreCancha) => {
    if (direccionesCanchas[nombreCancha]) return; // Ya cargada
    
    try {
      const { data: cancha, error } = await supabase
        .from('cancheros')
        .select('direccion')
        .eq('nombre_cancha', nombreCancha)
        .single();

      if (error) {
        console.error('Error cargando dirección de cancha:', error);
        setDireccionesCanchas(prev => ({
          ...prev,
          [nombreCancha]: 'Dirección no disponible'
        }));
        return;
      }

      setDireccionesCanchas(prev => ({
        ...prev,
        [nombreCancha]: cancha?.direccion || 'Dirección no disponible'
      }));
    } catch (err) {
      console.error('Error:', err);
      setDireccionesCanchas(prev => ({
        ...prev,
        [nombreCancha]: 'Dirección no disponible'
      }));
    }
  };

  // Función para cargar inscripciones pendientes de un partido específico
  const cargarSolicitudesPendientes = async (partidoId) => {
    if (solicitudesPendientes[partidoId]) return; // Ya cargadas
    
    setLoadingSolicitudes(prev => ({ ...prev, [partidoId]: true }));
    
    try {
      const { data: inscripciones, error } = await supabase
        .from('inscripciones')
        .select(`
          id,
          estado,
          posicion,
          jugadores (
            nombre,
            categoria
          )
        `)
        .eq('partido_id', partidoId)
        .eq('estado', 'pendiente');

      if (error) {
        console.error('Error cargando inscripciones pendientes:', error);
        return;
      }

      setSolicitudesPendientes(prev => ({
        ...prev,
        [partidoId]: inscripciones || []
      }));
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoadingSolicitudes(prev => ({ ...prev, [partidoId]: false }));
    }
  };

  const toggleExpansion = (partido) => {
    const isCurrentlyExpanded = expandedId === partido.id;
    
    if (isCurrentlyExpanded) {
      setExpandedId(null);
    } else {
      setExpandedId(partido.id);
      // Cargar dirección de la cancha
      if (partido.nombre_cancha) {
        cargarDireccionCancha(partido.nombre_cancha);
      }
      // Si soy el creador del partido, cargar solicitudes pendientes
      if (partido.esPropio) {
        cargarSolicitudesPendientes(partido.id);
      }
    }
  };

  // Función para formatear fecha (dd/MM/yy para detalle)
  const formatearFechaDetalle = (fecha) => {
    if (!fecha) return 'Fecha no disponible';
    try {
      // Si la fecha ya viene en formato YYYY-MM-DD
      const [year, month, day] = fecha.split('-');
      if (year && month && day) {
        const yearShort = year.slice(-2);
        return `${day}/${month}/${yearShort}`;
      }
      
      // Si es un objeto Date
      const date = new Date(fecha);
      if (isNaN(date.getTime())) return 'Fecha no disponible';
      
      const dia = date.getDate().toString().padStart(2, '0');
      const mes = (date.getMonth() + 1).toString().padStart(2, '0');
      const año = date.getFullYear().toString().slice(-2);
      return `${dia}/${mes}/${año}`;
    } catch (error) {
      console.error('Error formateando fecha:', error);
      return 'Fecha no disponible';
    }
  };

  // Función para formatear hora (HH:mm)
  const formatearHora = (hora) => {
    if (!hora) return 'Hora no disponible';
    return hora.slice(0, 5); // Toma solo HH:mm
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
                        onClick={() => toggleExpansion(partido)}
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
                        <div style={{
                          fontSize: '18px',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                          userSelect: 'none',
                          transition: 'transform 0.2s ease',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '30px',
                          height: '30px'
                        }}>
                          {isExpanded ? '✕' : '+'}
                        </div>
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
                              <div>{formatearHora(partido.hora)}</div>
                            </div>
                            
                            {partido.categoria && (
                              <div className="info-item">
                                <strong>🏆 Categoría:</strong>
                                <div>{partido.categoria}</div>
                              </div>
                            )}
                            
                            {/* <div className="info-item">
                              <strong>📍 Dirección:</strong>
                              <div>{direccionesCanchas[partido.nombre_cancha] || 'Cargando dirección...'}</div>
                            </div> */}
                            
                            <div className="info-item">
                              <strong>👥 Jugadores:</strong>
                              <div>{partido.jugadores.anotados}/{partido.jugadores.total} confirmados</div>
                            </div>
                          </div>

                          {/* Inscripciones pendientes - Solo si soy el creador */}
                          {partido.esPropio && (
                            <div style={{
                              marginTop: '20px',
                              backgroundColor: '#f5f5f5',
                              borderRadius: '8px',
                              padding: '15px',
                              border: '1px solid #ddd'
                            }}>
                              <h4 style={{
                                margin: '0 0 15px 0',
                                fontSize: '16px',
                                fontWeight: '600',
                                color: '#333'
                              }}>Solicitudes Pendientes</h4>
                              
                              {loadingSolicitudes[partido.id] ? (
                                <div style={{
                                  color: '#666',
                                  fontStyle: 'italic',
                                  textAlign: 'center',
                                  padding: '10px'
                                }}>Cargando solicitudes...</div>
                              ) : solicitudesPendientes[partido.id]?.length > 0 ? (
                                <div style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '8px'
                                }}>
                                  {solicitudesPendientes[partido.id].map((inscripcion) => (
                                    <div key={inscripcion.id} style={{
                                      display: 'grid',
                                      gridTemplateColumns: '1fr 1fr 1fr',
                                      gap: '10px',
                                      padding: '8px 0',
                                      alignItems: 'center',
                                      borderBottom: '1px solid #e0e0e0'
                                    }}>
                                      <div style={{
                                        fontWeight: '600',
                                        color: '#333',
                                        fontSize: '14px'
                                      }}>
                                        {inscripcion.jugadores.nombre}
                                      </div>
                                      <div style={{
                                        color: '#666',
                                        fontSize: '13px',
                                        textAlign: 'center'
                                      }}>
                                        {inscripcion.jugadores.categoria}
                                      </div>
                                      <div style={{
                                        color: '#555',
                                        fontSize: '13px',
                                        textAlign: 'right',
                                        fontStyle: 'italic'
                                      }}>
                                        {inscripcion.posicion}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div style={{
                                  color: '#999',
                                  textAlign: 'center',
                                  fontStyle: 'italic',
                                  padding: '10px'
                                }}>
                                  No hay solicitudes pendientes
                                </div>
                              )}
                            </div>
                          )}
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