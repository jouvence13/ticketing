import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { eventService } from '../services/api';
import '../styles/EventStats.css';

interface ScanItem {
  id: number;
  direction: 'IN' | 'OUT';
  scannedAt: string;
  ticket: { ticketNumber: string };
  scannedBy: { id: number; name: string };
}

interface EventStats {
  eventId: number;
  totalTickets: number;
  ticketsSold: number;
  availableTickets: number;
  revenue: number;
  scansIn: number;
  scansOut: number;
  lastScans: ScanItem[];
}

export const EventStatsPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const [stats, setStats] = useState<EventStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await eventService.getEventStats(eventId!);
      setStats(data);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Erreur lors du chargement des stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (eventId) {
      loadStats();
    }
  }, [eventId]);

  if (loading) {
    return (
      <div className="event-stats-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Chargement des statistiques...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="event-stats-container">
        <div className="error-message">{error || 'Stats indisponibles'}</div>
      </div>
    );
  }

  return (
    <div className="event-stats-container">
      <div className="event-stats-header">
        <button className="btn btn-secondary" onClick={() => navigate(-1)}>
          Retour
        </button>
        <h1>Statistiques événement #{stats.eventId}</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Vendus</h3>
          <p>{stats.ticketsSold}</p>
        </div>
        <div className="stat-card">
          <h3>Disponibles</h3>
          <p>{stats.availableTickets}</p>
        </div>
        <div className="stat-card">
          <h3>Chiffre d'affaires</h3>
          <p>{stats.revenue.toFixed(2)}€</p>
        </div>
        <div className="stat-card">
          <h3>Scans IN</h3>
          <p>{stats.scansIn}</p>
        </div>
        <div className="stat-card">
          <h3>Scans OUT</h3>
          <p>{stats.scansOut}</p>
        </div>
      </div>

      <div className="last-scans">
        <h2>Derniers scans</h2>
        <ul>
          {stats.lastScans.length === 0 ? (
            <li>Aucun scan</li>
          ) : (
            stats.lastScans.map((scan) => (
              <li key={scan.id}>
                <strong>{scan.ticket.ticketNumber}</strong> • {scan.direction} • {new Date(scan.scannedAt).toLocaleString('fr-FR')} • {scan.scannedBy.name}
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
};
