import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate, Navigate } from 'react-router-dom';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

// Configure axios defaults
axios.defaults.baseURL = API_URL;

// Auth context
const AuthContext = React.createContext(null);

// Auth provider
function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const response = await axios.get('/api/auth/me');
      setUser(response.data);
    } catch (error) {
      console.error('Error fetching user:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = (token, user) => {
    localStorage.setItem('token', token);
    setToken(token);
    setUser(user);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

const useAuth = () => React.useContext(AuthContext);

// Protected route component
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loading />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// Header Component
function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('¡Sesión cerrada!');
    navigate('/login');
  };

  return (
    <header className="bg-primary border-b border-gray-800 sticky top-0 z-50 shadow-xl">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-accent to-accentDark rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-2xl">⚽</span>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">cevix</h1>
              <p className="text-xs text-accent">Pronósticos de Fútbol</p>
            </div>
          </Link>
          
          {user ? (
            <div className="flex items-center space-x-4">
              <Link to="/favorites" className="text-gray-300 hover:text-accent transition-colors">
                ⭐ Favoritos
              </Link>
              <div className="flex items-center space-x-3">
                <span className="text-white">👤 {user.name}</span>
                <button
                  onClick={handleLogout}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Cerrar Sesión
                </button>
              </div>
            </div>
          ) : (
            <div className="flex space-x-3">
              <Link
                to="/login"
                className="bg-secondary hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Iniciar Sesión
              </Link>
              <Link
                to="/register"
                className="bg-accent hover:bg-accentDark text-white px-4 py-2 rounded-lg transition-colors"
              >
                Registrarse
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

// Loading Component
function Loading() {
  return (
    <div className="flex justify-center items-center h-64">
      <div className="loading-spinner"></div>
    </div>
  );
}

// Login Page
function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post('/api/auth/login', { email, password });
      login(response.data.access_token, response.data.user);
      toast.success('¡Bienvenido de nuevo!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-accent to-accentDark rounded-2xl flex items-center justify-center shadow-lg mx-auto mb-4">
            <span className="text-4xl">⚽</span>
          </div>
          <h2 className="text-4xl font-bold text-white mb-2">Iniciar Sesión</h2>
          <p className="text-gray-400">Ingresa a tu cuenta de cevix</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-secondary rounded-xl p-8 border border-gray-700">
          <div className="mb-6">
            <label className="block text-white mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-primary border border-gray-700 text-white focus:border-accent focus:outline-none"
              placeholder="tu@email.com"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-white mb-2">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-primary border border-gray-700 text-white focus:border-accent focus:outline-none"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent hover:bg-accentDark text-white font-semibold py-3 rounded-lg transition-all shadow-lg disabled:opacity-50"
          >
            {loading ? 'Ingresando...' : 'Iniciar Sesión'}
          </button>

          <p className="text-center text-gray-400 mt-6">
            ¿No tienes cuenta?{' '}
            <Link to="/register" className="text-accent hover:text-accentDark">
              Regístrate
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

// Register Page
function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post('/api/auth/register', { name, email, password });
      login(response.data.access_token, response.data.user);
      toast.success('¡Cuenta creada exitosamente!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al registrarse');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-accent to-accentDark rounded-2xl flex items-center justify-center shadow-lg mx-auto mb-4">
            <span className="text-4xl">⚽</span>
          </div>
          <h2 className="text-4xl font-bold text-white mb-2">Crear Cuenta</h2>
          <p className="text-gray-400">Regístrate en cevix</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-secondary rounded-xl p-8 border border-gray-700">
          <div className="mb-6">
            <label className="block text-white mb-2">Nombre</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-primary border border-gray-700 text-white focus:border-accent focus:outline-none"
              placeholder="Tu nombre"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-white mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-primary border border-gray-700 text-white focus:border-accent focus:outline-none"
              placeholder="tu@email.com"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-white mb-2">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-primary border border-gray-700 text-white focus:border-accent focus:outline-none"
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent hover:bg-accentDark text-white font-semibold py-3 rounded-lg transition-all shadow-lg disabled:opacity-50"
          >
            {loading ? 'Creando cuenta...' : 'Registrarse'}
          </button>

          <p className="text-center text-gray-400 mt-6">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-accent hover:text-accentDark">
              Inicia sesión
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

// Home Page - Leagues Grid
function HomePage() {
  const [leagues, setLeagues] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchLeagues();
  }, []);

  const fetchLeagues = async () => {
    try {
      const response = await axios.get('/api/leagues');
      setLeagues(response.data.leagues);
    } catch (error) {
      console.error('Error fetching leagues:', error);
      toast.error('Error al cargar las ligas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary">
      <Header />
      <main className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h2 className="text-5xl font-bold text-white mb-4">Ligas de Fútbol</h2>
          <p className="text-xl text-gray-400">Selecciona una liga para ver partidos y pronósticos con datos reales</p>
        </div>

        {loading ? (
          <Loading />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {leagues.map((league) => (
              <div
                key={league.id}
                className="league-card"
                onClick={() => navigate(`/league/${league.id}`)}
                data-testid={`league-card-${league.id}`}
              >
                <div className="league-icon">
                  <img src={league.logo} alt={league.name} className="w-full h-full object-contain" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{league.name}</h3>
                <div className="flex items-center space-x-2 mb-2">
                  <img src={league.flag} alt={league.country} className="w-6 h-4 object-cover rounded" />
                  <p className="text-gray-400 text-sm">{league.country}</p>
                </div>
                <div className="flex justify-between items-center mt-4">
                  <span className="badge badge-info">{league.season}</span>
                  <span className="text-accent font-semibold flex items-center">
                    Ver partidos →
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

// League Matches Page
function LeaguePage() {
  const { leagueId } = useParams();
  const [matches, setMatches] = useState([]);
  const [league, setLeague] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    fetchLeagueData();
  }, [leagueId]);

  const fetchLeagueData = async () => {
    try {
      const [leaguesResponse, matchesResponse] = await Promise.all([
        axios.get('/api/leagues'),
        axios.get(`/api/leagues/${leagueId}/matches`)
      ]);
      
      const currentLeague = leaguesResponse.data.leagues.find(l => l.id === leagueId);
      setLeague(currentLeague);
      setMatches(matchesResponse.data.matches);
    } catch (error) {
      console.error('Error fetching league data:', error);
      toast.error('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const filteredMatches = matches.filter(match => {
    if (filter === 'upcoming') return match.status !== 'FT';
    if (filter === 'finished') return match.status === 'FT';
    return true;
  });

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-primary">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <button 
          onClick={() => navigate('/')}
          className="mb-6 text-accent hover:text-accentDark flex items-center space-x-2 transition-colors"
        >
          <span>←</span>
          <span>Volver a ligas</span>
        </button>

        {league && (
          <div className="bg-secondary rounded-xl p-6 mb-8 border border-gray-700">
            <div className="flex items-center space-x-4">
              <img src={league.logo} alt={league.name} className="w-16 h-16 object-contain" />
              <div>
                <h2 className="text-3xl font-bold text-white">{league.name}</h2>
                <div className="flex items-center space-x-2">
                  <img src={league.flag} alt={league.country} className="w-6 h-4 object-cover rounded" />
                  <p className="text-gray-400">{league.country} • {league.season}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex space-x-4 mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`px-6 py-2 rounded-lg font-semibold transition-all ${
              filter === 'all' ? 'bg-accent text-white' : 'bg-secondary text-gray-400 hover:bg-gray-700'
            }`}
          >
            Todos
          </button>
          <button
            onClick={() => setFilter('upcoming')}
            className={`px-6 py-2 rounded-lg font-semibold transition-all ${
              filter === 'upcoming' ? 'bg-accent text-white' : 'bg-secondary text-gray-400 hover:bg-gray-700'
            }`}
          >
            Próximos
          </button>
          <button
            onClick={() => setFilter('finished')}
            className={`px-6 py-2 rounded-lg font-semibold transition-all ${
              filter === 'finished' ? 'bg-accent text-white' : 'bg-secondary text-gray-400 hover:bg-gray-700'
            }`}
          >
            Finalizados
          </button>
        </div>

        {loading ? (
          <Loading />
        ) : (
          <div className="space-y-4">
            {filteredMatches.map((match) => (
              <div
                key={match.id}
                className="match-card cursor-pointer"
                onClick={() => navigate(`/match/${match.id}`)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 flex-1">
                    <img src={match.home_logo} alt={match.home_team} className="w-12 h-12 object-contain" />
                    <span className="text-lg font-semibold text-white">{match.home_team}</span>
                  </div>

                  <div className="flex flex-col items-center mx-8">
                    {match.status === 'FT' ? (
                      <div className="flex space-x-4 text-2xl font-bold text-white">
                        <span>{match.home_score}</span>
                        <span className="text-gray-500">-</span>
                        <span>{match.away_score}</span>
                      </div>
                    ) : (
                      <div className="text-xl font-bold text-accent">VS</div>
                    )}
                    <div className="text-xs text-gray-500 mt-2">{formatDate(match.date)}</div>
                    <span className={`badge mt-2 ${
                      match.status === 'FT' ? 'badge-success' : 'badge-warning'
                    }`}>
                      {match.status === 'FT' ? 'Finalizado' : 'Próximo'}
                    </span>
                  </div>

                  <div className="flex items-center space-x-3 flex-1 justify-end">
                    <span className="text-lg font-semibold text-white">{match.away_team}</span>
                    <img src={match.away_logo} alt={match.away_team} className="w-12 h-12 object-contain" />
                  </div>
                </div>

                {match.status !== 'FT' && (
                  <div className="mt-4 pt-4 border-t border-gray-700">
                    <button className="text-accent hover:text-accentDark font-semibold text-sm flex items-center space-x-2">
                      <span>Ver pronóstico</span>
                      <span>→</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

// Match Detail with Prediction
function MatchPage() {
  const { matchId } = useParams();
  const [match, setMatch] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchMatchData();
  }, [matchId]);

  const fetchMatchData = async () => {
    try {
      const [matchResponse, predictionResponse] = await Promise.all([
        axios.get(`/api/matches/${matchId}`),
        axios.get(`/api/matches/${matchId}/prediction`)
      ]);
      
      setMatch(matchResponse.data);
      setPrediction(predictionResponse.data);
    } catch (error) {
      console.error('Error fetching match data:', error);
      toast.error('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async () => {
    if (!user) {
      toast.info('Inicia sesión para guardar favoritos');
      navigate('/login');
      return;
    }

    try {
      if (isFavorite) {
        await axios.delete(`/api/favorites/${matchId}`);
        setIsFavorite(false);
        toast.success('Eliminado de favoritos');
      } else {
        await axios.post(`/api/favorites/${matchId}`);
        setIsFavorite(true);
        toast.success('Agregado a favoritos');
      }
    } catch (error) {
      toast.error('Error al actualizar favoritos');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { 
      weekday: 'long',
      day: 'numeric', 
      month: 'long', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-primary">
        <Header />
        <Loading />
      </div>
    );
  }

  if (!match) {
    return (
      <div className="min-h-screen bg-primary">
        <Header />
        <div className="container mx-auto px-4 py-12 text-center">
          <h2 className="text-2xl text-white">Partido no encontrado</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary">
      <Header />
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <button 
            onClick={() => navigate(-1)}
            className="text-accent hover:text-accentDark flex items-center space-x-2 transition-colors"
          >
            <span>←</span>
            <span>Volver</span>
          </button>

          <button
            onClick={toggleFavorite}
            className="text-3xl hover:scale-110 transition-transform"
          >
            {isFavorite ? '⭐' : '☆'}
          </button>
        </div>

        <div className="bg-secondary rounded-xl p-8 mb-8 border border-gray-700">
          <div className="text-center mb-6">
            <span className={`badge ${
              match.status === 'FT' ? 'badge-success' : 'badge-warning'
            }`}>
              {match.status === 'FT' ? 'Finalizado' : 'Próximo'}
            </span>
            <p className="text-gray-400 mt-2">{formatDate(match.date)}</p>
            {match.venue && <p className="text-gray-500 text-sm mt-1">🏟️ {match.venue}</p>}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex flex-col items-center flex-1">
              <img src={match.home_logo} alt={match.home_team} className="w-24 h-24 object-contain mb-4" />
              <h3 className="text-2xl font-bold text-white text-center">{match.home_team}</h3>
            </div>

            <div className="flex flex-col items-center mx-8">
              {match.status === 'FT' ? (
                <div className="flex space-x-6 text-5xl font-bold text-white">
                  <span>{match.home_score}</span>
                  <span className="text-gray-500">-</span>
                  <span>{match.away_score}</span>
                </div>
              ) : (
                <div className="text-4xl font-bold text-accent">VS</div>
              )}
            </div>

            <div className="flex flex-col items-center flex-1">
              <img src={match.away_logo} alt={match.away_team} className="w-24 h-24 object-contain mb-4" />
              <h3 className="text-2xl font-bold text-white text-center">{match.away_team}</h3>
            </div>
          </div>
        </div>

        {prediction && match.status !== 'FT' && (
          <div className="bg-secondary rounded-xl p-8 border border-gray-700">
            <h3 className="text-3xl font-bold text-white mb-6 text-center">Pronóstico</h3>
            
            <div className="bg-primary rounded-lg p-6 mb-6 border border-accent">
              <div className="text-center">
                <p className="text-gray-400 mb-2">Resultado más probable</p>
                <h4 className="text-3xl font-bold text-accent mb-2">{prediction.predicted_winner}</h4>
                <span className={`badge ${
                  prediction.confidence === 'Alta' ? 'badge-success' : 'badge-warning'
                }`}>
                  Confianza: {prediction.confidence}
                </span>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-white font-semibold">{match.home_team} gana</span>
                  <span className="text-accent font-bold">{(prediction.home_win_prob * 100).toFixed(0)}%</span>
                </div>
                <div className="bg-primary rounded-full h-3 overflow-hidden">
                  <div 
                    className="prediction-bar bg-gradient-to-r from-green-500 to-green-400"
                    style={{ width: `${prediction.home_win_prob * 100}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-white font-semibold">Empate</span>
                  <span className="text-accent font-bold">{(prediction.draw_prob * 100).toFixed(0)}%</span>
                </div>
                <div className="bg-primary rounded-full h-3 overflow-hidden">
                  <div 
                    className="prediction-bar bg-gradient-to-r from-yellow-500 to-yellow-400"
                    style={{ width: `${prediction.draw_prob * 100}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-white font-semibold">{match.away_team} gana</span>
                  <span className="text-accent font-bold">{(prediction.away_win_prob * 100).toFixed(0)}%</span>
                </div>
                <div className="bg-primary rounded-full h-3 overflow-hidden">
                  <div 
                    className="prediction-bar bg-gradient-to-r from-blue-500 to-blue-400"
                    style={{ width: `${prediction.away_win_prob * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="bg-primary rounded-lg p-6 border border-gray-700">
              <h5 className="text-lg font-bold text-white mb-3">Análisis</h5>
              <p className="text-gray-300 leading-relaxed">{prediction.analysis}</p>
            </div>
          </div>
        )}

        {match.status === 'FT' && (
          <div className="bg-secondary rounded-xl p-8 border border-gray-700 text-center">
            <p className="text-gray-400 text-lg">Este partido ya ha finalizado</p>
          </div>
        )}
      </main>
    </div>
  );
}

// Favorites Page
function FavoritesPage() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const response = await axios.get('/api/favorites');
      setFavorites(response.data.favorites);
    } catch (error) {
      console.error('Error fetching favorites:', error);
      toast.error('Error al cargar favoritos');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary">
      <Header />
      <main className="container mx-auto px-4 py-12">
        <h2 className="text-4xl font-bold text-white mb-8">Mis Favoritos</h2>

        {loading ? (
          <Loading />
        ) : favorites.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 text-xl mb-4">No tienes partidos favoritos aún</p>
            <button
              onClick={() => navigate('/')}
              className="btn-primary"
            >
              Explorar ligas
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {favorites.map((match) => (
              <div
                key={match.id}
                className="match-card cursor-pointer"
                onClick={() => navigate(`/match/${match.id}`)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 flex-1">
                    <img src={match.home_logo} alt={match.home_team} className="w-12 h-12 object-contain" />
                    <span className="text-lg font-semibold text-white">{match.home_team}</span>
                  </div>

                  <div className="text-xl font-bold text-accent mx-8">VS</div>

                  <div className="flex items-center space-x-3 flex-1 justify-end">
                    <span className="text-lg font-semibold text-white">{match.away_team}</span>
                    <img src={match.away_logo} alt={match.away_team} className="w-12 h-12 object-contain" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

// Main App Component
function App() {
  return (
    <AuthProvider>
      <Router>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="dark"
        />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<HomePage />} />
          <Route path="/league/:leagueId" element={<LeaguePage />} />
          <Route path="/match/:matchId" element={<MatchPage />} />
          <Route path="/favorites" element={
            <ProtectedRoute>
              <FavoritesPage />
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;