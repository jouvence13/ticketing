import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { statsService } from '../services/api';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import '../styles/AdvancedStats.css';

interface SalesByDay {
  date: string;
  count: number;
  revenue: number;
}

interface ScansByHour {
  hour: string;
  entry: number;
  exit: number;
}

interface RevenueByType {
  type: string;
  count: number;
  revenue: number;
}

interface StatusDistribution {
  status: string;
  count: number;
}

interface RealtimeStats {
  totalTickets: number;
  scannedTickets: number;
  currentAttendance: number;
  totalRevenue: number;
  statusDistribution: StatusDistribution[];
  recentScans: number;
  timestamp: string;
}

export const AdvancedStatsPage: React.FC = () => {
  const { eventId } = useParams<{ eventId?: string }>();
  const navigate = useNavigate();

  const [salesByDay, setSalesByDay] = useState<SalesByDay[]>([]);
  const [scansByHour, setScansByHour] = useState<ScansByHour[]>([]);
  const [revenueByType, setRevenueByType] = useState<RevenueByType[]>([]);
  const [statusDistribution, setStatusDistribution] = useState<StatusDistribution[]>([]);
  const [realtimeStats, setRealtimeStats] = useState<RealtimeStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);

  const loadStats = async () => {
    try {
      setLoading(true);
      const [salesData, scansData, revenueData, statusData] = await Promise.all([
        statsService.getSalesByDay(eventId),
        statsService.getScansByHour(eventId),
        statsService.getRevenueByTicketType(eventId),
        statsService.getTicketStatusDistribution(eventId),
      ]);

      setSalesByDay(salesData);
      setScansByHour(scansData);
      setRevenueByType(revenueData);
      setStatusDistribution(statusData);

      if (eventId) {
        const realtimeData = await statsService.getEventRealtimeStats(eventId);
        setRealtimeStats(realtimeData);
      }

      setError('');
    } catch (err) {
      console.error('Error loading stats:', err);
      setError('Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, [eventId]);

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      loadStats();
    }, 30000); // Rafraîchir toutes les 30 secondes

    return () => clearInterval(interval);
  }, [autoRefresh, eventId]);

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];

  if (loading && !salesByDay.length) {
    return (
      <div className="stats-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Chargement des statistiques...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="stats-container">
      <div className="stats-header">
        <h1>Statistiques Avancées</h1>
        <div className="stats-controls">
          <label className="refresh-toggle">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />
            Rafraîchissement auto (30s)
          </label>
          <button className="btn btn-primary" onClick={loadStats}>
            Actualiser
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Statistiques temps réel */}
      {realtimeStats && (
        <div className="realtime-section">
          <h2>Statistiques en Temps Réel</h2>
          <div className="realtime-grid">
            <div className="realtime-card">
              <h3>Tickets Vendus</h3>
              <p className="stat-value">{realtimeStats.totalTickets}</p>
            </div>
            <div className="realtime-card">
              <h3>Tickets Scannés</h3>
              <p className="stat-value">{realtimeStats.scannedTickets}</p>
            </div>
            <div className="realtime-card">
              <h3>Présents Actuellement</h3>
              <p className="stat-value">{realtimeStats.currentAttendance}</p>
            </div>
            <div className="realtime-card">
              <h3>Revenus Totaux</h3>
              <p className="stat-value">{realtimeStats.totalRevenue.toFixed(2)}€</p>
            </div>
            <div className="realtime-card">
              <h3>Scans Récents (1h)</h3>
              <p className="stat-value">{realtimeStats.recentScans}</p>
            </div>
            <div className="realtime-card">
              <h3>Dernière MAJ</h3>
              <p className="stat-timestamp">
                {new Date(realtimeStats.timestamp).toLocaleTimeString('fr-FR')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Ventes par jour */}
      <div className="chart-section">
        <h2>Ventes par Jour (30 derniers jours)</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={salesByDay}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="count"
              stroke="#6366f1"
              name="Nombre de tickets"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="revenue"
              stroke="#10b981"
              name="Revenus (€)"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Scans par heure */}
      <div className="chart-section">
        <h2>Scans par Heure (24 dernières heures)</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={scansByHour}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="hour" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="entry" fill="#6366f1" name="Entrées" />
            <Bar dataKey="exit" fill="#ec4899" name="Sorties" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Revenus par type de ticket */}
      <div className="chart-section">
        <h2>Revenus par Type de Ticket</h2>
        <div className="chart-row">
          <div className="chart-col">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={revenueByType}
                  dataKey="revenue"
                  nameKey="type"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {revenueByType.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-col">
            <div className="type-breakdown">
              {revenueByType.map((item, index) => (
                <div key={index} className="type-item">
                  <div
                    className="type-color"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  ></div>
                  <div className="type-details">
                    <h4>{item.type}</h4>
                    <p>
                      {item.count} tickets - {item.revenue.toFixed(2)}€
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Distribution des statuts */}
      <div className="chart-section">
        <h2>Distribution des Statuts de Tickets</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={statusDistribution}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="status" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="count" fill="#6366f1" name="Nombre de tickets" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
