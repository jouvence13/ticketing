import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventService, ticketService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FaPlus, FaTrash, FaEye, FaCheckCircle, FaLock, FaTimesCircle, FaCalendar, FaMapMarkerAlt, FaTicketAlt, FaEuroSign } from 'react-icons/fa';
import '../styles/MyEvents.css';

interface Event {
  id: number;
  title: string;
  description: string;
  date: string;
  location: string;
  totalTickets: number;
  ticketsSold: number;
  price: number;
  status: string;
  organizer?: {
    id: number;
    name: string;
    email: string;
  };
}

export const MyEventsPage: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user?.role !== 'organizer') {
      navigate('/');
      return;
    }
    loadEvents();
  }, [user, navigate]);

  const loadEvents = async () => {
    try {
      const data = await eventService.getMyEvents();
      setEvents(data);
      setError('');
    } catch (err: any) {
      setError('Erreur lors du chargement des événements');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (eventId: number) => {
    try {
      await eventService.updateEvent(eventId.toString(), { status: 'published' });
      loadEvents();
      alert('Événement publié avec succès!');
    } catch (err: any) {
      alert('Erreur: ' + (err.response?.data?.message || 'Erreur inconnue'));
    }
  };

  const handleDelete = async (eventId: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet événement? Cette action est irréversible.')) {
      return;
    }
    try {
      await eventService.deleteEvent(eventId.toString());
      loadEvents();
      alert('Événement supprimé!');
    } catch (err: any) {
      alert('Erreur: ' + (err.response?.data?.message || 'Erreur inconnue'));
    }
  };

  const handleExport = async (eventId: number) => {
    try {
      const blob = await ticketService.exportEventTickets(eventId.toString());
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `event-${eventId}-tickets.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Erreur lors de l\'export');
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: { [key: string]: { icon: React.ReactNode; label: string; class: string } } = {
      draft: { icon: <FaLock />, label: 'Brouillon', class: 'status-draft' },
      published: { icon: <FaCheckCircle />, label: 'Publié', class: 'status-published' },
      cancelled: { icon: <FaTimesCircle />, label: 'Annulé', class: 'status-cancelled' },
      completed: { icon: <FaCheckCircle />, label: 'Terminé', class: 'status-completed' },
    };
    const config = statusConfig[status] || statusConfig.draft;
    return (
      <span className={`status-badge ${config.class}`}>
        {config.icon} {config.label}
      </span>
    );
  };

  const getProgressPercentage = (sold: number, total: number) => {
    return total === 0 ? 0 : Math.round((sold / total) * 100);
  };

  if (loading) {
    return (
      <div className="my-events-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Chargement de vos événements...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="my-events-container">
      <div className="my-events-header">
        <div>
          <h1>Mes événements</h1>
          <p className="subtitle">Gérez vos événements et tickets</p>
        </div>
        <button onClick={() => navigate('/create-event')} className="btn btn-primary btn-lg">
          <FaPlus /> Créer un événement
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {events.length === 0 ? (
        <div className="no-events">
          <div className="no-events-content">
            <div className="no-events-icon"></div>
            <h2>Aucun événement créé</h2>
            <p>Commencez à créer des événements pour vendre vos tickets!</p>
            <button onClick={() => navigate('/create-event')} className="btn btn-primary btn-lg">
              <FaPlus /> Créer votre premier événement
            </button>
          </div>
        </div>
      ) : (
        <div className="events-grid">
          {events.map((event) => (
            <div key={event.id} className="event-card">
              <div className="event-card-header">
                <div className="event-status">
                  {getStatusBadge(event.status)}
                </div>
                <div className="event-actions-top">
                  <button
                    onClick={() => handleDelete(event.id)}
                    className="btn-icon btn-delete"
                    title="Supprimer"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>

              <div className="event-card-body">
                <h3 className="event-title">{event.title}</h3>
                <p className="event-description">{event.description.substring(0, 100)}...</p>

                <div className="event-info">
                  <div className="info-item">
                    <FaCalendar className="icon" />
                    <span>{new Date(event.date).toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}</span>
                  </div>
                  <div className="info-item">
                    <FaMapMarkerAlt className="icon" />
                    <span>{event.location}</span>
                  </div>
                  <div className="info-item">
                    <FaEuroSign className="icon" />
                    <span>{event.price.toFixed(2)}€ par ticket</span>
                  </div>
                </div>

                <div className="ticket-stats">
                  <div className="stat">
                    <FaTicketAlt />
                    <div className="stat-content">
                      <span className="stat-label">Tickets</span>
                      <span className="stat-value">{event.ticketsSold}/{event.totalTickets}</span>
                    </div>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Progression</span>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
                        style={{ width: `${getProgressPercentage(event.ticketsSold, event.totalTickets)}%` }}
                      ></div>
                    </div>
                    <span className="stat-value">{getProgressPercentage(event.ticketsSold, event.totalTickets)}%</span>
                  </div>
                </div>
              </div>

              <div className="event-card-footer">
                {event.status === 'draft' && (
                  <button
                    onClick={() => handlePublish(event.id)}
                    className="btn btn-success btn-full"
                  >
                    <FaCheckCircle /> Publier l'événement
                  </button>
                )}
                <button
                  onClick={() => handleExport(event.id)}
                  className="btn btn-secondary"
                >
                  Export CSV
                </button>
                <button
                  onClick={() => navigate(`/event/${event.id}/stats`)}
                  className="btn btn-secondary"
                >
                  Stats
                </button>
                <button
                  onClick={() => navigate(`/event/${event.id}`)}
                  className="btn btn-info"
                >
                  <FaEye /> Détails
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

