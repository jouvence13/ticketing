import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { AuthPage } from './pages/AuthPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { HomePage } from './pages/HomePage';
import { EventsList } from './pages/EventsList';
import { EventDetailsPage } from './pages/EventDetailsPage';
import { ScannerPage } from './pages/ScannerPage';
import { CreateEventPage } from './pages/CreateEventPage';
import { MyEventsPage } from './pages/MyEventsPage';
import { MyTicketsPage } from './pages/MyTicketsPage';
import { AdminPage } from './pages/AdminPage';
import { EventStatsPage } from './pages/EventStatsPage';
import AgentManagementPage from './pages/AgentManagementPage';
import { AdvancedStatsPage } from './pages/AdvancedStatsPage';
import { AuthProvider, useAuth } from './context/AuthContext';
import './App.css';

function AppContent() {
  const { user, logout, isLoading } = useAuth();

  if (isLoading) {
    return <div className="loading">Chargement...</div>;
  }

  return (
    <Router>
      <div className="app">
        <nav className="navbar">
          <div className="nav-container">
            <Link to="/" className="nav-logo">
               TicketApp
            </Link>
            <ul className="nav-menu">
              <li>
                <Link to="/">Accueil</Link>
              </li>
              <li>
                <Link to="/events">Tous les événements</Link>
              </li>
              {user && (
                <>
                  {user.role === 'organizer' && (
                    <>
                      <li>
                        <Link to="/my-events">Mes événements</Link>
                      </li>
                      <li>
                        <Link to="/scanner">Scanner</Link>
                      </li>
                    </>
                  )}
                  {(user.role === 'admin' || user.role === 'scanner') && (
                    <li>
                      <Link to="/scanner">Scanner</Link>
                    </li>
                  )}
                  {(user.role === 'admin' || user.role === 'organizer') && (
                    <li>
                      <Link to="/stats">Statistiques</Link>
                    </li>
                  )}
                  {user.role === 'admin' && (
                    <>
                      <li>
                        <Link to="/admin">Admin</Link>
                      </li>
                      <li>
                        <Link to="/agents/manage">Gestion Agents</Link>
                      </li>
                    </>
                  )}
                  {user.role === 'organizer' && (
                    <li>
                      <Link to="/agents/manage">Gestion Agents</Link>
                    </li>
                  )}
                  {user.role === 'user' && (
                    <li>
                      <Link to="/my-tickets">Mes tickets</Link>
                    </li>
                  )}
                  <li>
                    <button onClick={logout} className="logout-btn">
                      Déconnexion ({user.name})
                    </button>
                  </li>
                </>
              )}
              {!user && (
                <>
                  <li>
                    <Link to="/login">Connexion</Link>
                  </li>
                  <li>
                    <Link to="/register">Inscription</Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={user ? <HomePage /> : <Navigate to="/login" />} />
            <Route path="/events" element={user ? <EventsList /> : <Navigate to="/login" />} />
            <Route path="/event/:eventId" element={user ? <EventDetailsPage /> : <Navigate to="/login" />} />
            <Route path="/login" element={!user ? <AuthPage isLogin={true} /> : <Navigate to="/" />} />
            <Route path="/register" element={!user ? <AuthPage isLogin={false} /> : <Navigate to="/" />} />
            <Route path="/forgot-password" element={!user ? <ForgotPasswordPage /> : <Navigate to="/" />} />
            <Route path="/reset-password" element={!user ? <ResetPasswordPage /> : <Navigate to="/" />} />
            <Route 
              path="/create-event" 
              element={user?.role === 'organizer' ? <CreateEventPage /> : <Navigate to="/" />} 
            />
            <Route 
              path="/my-events" 
              element={user?.role === 'organizer' ? <MyEventsPage /> : <Navigate to="/" />} 
            />
            <Route 
              path="/scanner" 
              element={user?.role === 'organizer' || user?.role === 'admin' || user?.role === 'scanner' ? <ScannerPage /> : <Navigate to="/" />} 
            />
            <Route 
              path="/my-tickets" 
              element={user?.role === 'user' ? <MyTicketsPage /> : <Navigate to="/" />} 
            />
            <Route 
              path="/admin" 
              element={user?.role === 'admin' ? <AdminPage /> : <Navigate to="/" />} 
            />
            <Route 
              path="/agents/manage" 
              element={user?.role === 'organizer' || user?.role === 'admin' ? <AgentManagementPage /> : <Navigate to="/" />} 
            />
            <Route 
              path="/stats" 
              element={user?.role === 'organizer' || user?.role === 'admin' ? <AdvancedStatsPage /> : <Navigate to="/" />} 
            />
            <Route 
              path="/stats/:eventId" 
              element={user?.role === 'organizer' || user?.role === 'admin' ? <AdvancedStatsPage /> : <Navigate to="/" />} 
            />
            <Route 
              path="/event/:eventId/stats" 
              element={user?.role === 'organizer' || user?.role === 'admin' ? <EventStatsPage /> : <Navigate to="/" />} 
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
