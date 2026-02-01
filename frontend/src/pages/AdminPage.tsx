import React, { useEffect, useState } from 'react';
import { adminService, ticketService } from '../services/api';
import '../styles/Admin.css';

interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'organizer' | 'scanner' | 'admin';
  createdAt: string;
}

interface Ticket {
  id: number;
  ticketNumber: string;
  status: 'active' | 'blocked' | 'cancelled' | 'refunded';
  isScanned: boolean;
  entryCount: number;
  price: number;
  purchaseDate: string;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
  refundedAt?: string | null;
  refundAmount?: number | null;
  event?: { id: number; title: string };
  buyer?: { id: number; name: string; email: string };
  ticketType?: { id: number; name: string } | null;
}

export const AdminPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [activeTab, setActiveTab] = useState<'users' | 'tickets' | 'stats'>('users');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [cancellationReason, setCancellationReason] = useState('');
  const [refundAmount, setRefundAmount] = useState(0);
  const [stats, setStats] = useState<{
    totalUsers: number;
    totalOrganizers: number;
    totalAdmins: number;
    totalScanners: number;
    totalEvents: number;
    totalTickets: number;
    revenue: number;
    scansCount: number;
  } | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [usersData, ticketsData, statsData] = await Promise.all([
        adminService.listUsers(),
        adminService.listTickets(),
        adminService.getStats(),
      ]);
      setUsers(usersData);
      setTickets(ticketsData);
      setStats(statsData);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRoleChange = async (userId: number, role: User['role']) => {
    try {
      await adminService.updateUserRole(userId.toString(), role);
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
    } catch (err) {
      console.error(err);
      setError('Erreur lors de la mise à jour du rôle');
    }
  };

  const handleTicketStatus = async (ticketId: number, status: 'active' | 'blocked') => {
    try {
      await adminService.updateTicketStatus(ticketId.toString(), status);
      await loadData();
    } catch (err) {
      console.error(err);
      setError('Erreur lors de la mise à jour du ticket');
    }
  };

  const openCancelModal = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setCancellationReason('');
    setShowCancelModal(true);
  };

  const openRefundModal = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setRefundAmount(ticket.price);
    setShowRefundModal(true);
  };

  const handleCancelTicket = async () => {
    if (!selectedTicket || !cancellationReason.trim()) {
      setError('Veuillez saisir une raison d\'annulation');
      return;
    }
    try {
      await ticketService.cancelTicket(selectedTicket.id.toString(), cancellationReason);
      await loadData();
      setShowCancelModal(false);
      setSelectedTicket(null);
      setCancellationReason('');
    } catch (err) {
      console.error(err);
      setError('Erreur lors de l\'annulation du ticket');
    }
  };

  const handleRefundTicket = async () => {
    if (!selectedTicket || refundAmount <= 0) {
      setError('Veuillez saisir un montant valide');
      return;
    }
    try {
      await ticketService.refundTicket(selectedTicket.id.toString(), refundAmount);
      await loadData();
      setShowRefundModal(false);
      setSelectedTicket(null);
      setRefundAmount(0);
    } catch (err) {
      console.error(err);
      setError('Erreur lors du remboursement du ticket');
    }
  };

  if (loading) {
    return (
      <div className="admin-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>Administration</h1>
        <div className="tabs">
          <button
            className={activeTab === 'users' ? 'active' : ''}
            onClick={() => setActiveTab('users')}
          >
            Utilisateurs
          </button>
          <button
            className={activeTab === 'tickets' ? 'active' : ''}
            onClick={() => setActiveTab('tickets')}
          >
            Tickets
          </button>
          <button
            className={activeTab === 'stats' ? 'active' : ''}
            onClick={() => setActiveTab('stats')}
          >
            Statistiques
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {activeTab === 'users' ? (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Nom</th>
                <th>Email</th>
                <th>Rôle</th>
                <th>Créé le</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <select
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value as User['role'])}
                    >
                      <option value="user">User</option>
                      <option value="organizer">Organizer</option>
                      <option value="scanner">Scanner</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td>{new Date(user.createdAt).toLocaleDateString('fr-FR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : activeTab === 'tickets' ? (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Événement</th>
                <th>Acheteur</th>
                <th>Type</th>
                <th>Statut</th>
                <th>Entrées</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td>{ticket.ticketNumber}</td>
                  <td>{ticket.event?.title || '-'}</td>
                  <td>{ticket.buyer?.name || '-'}</td>
                  <td>{ticket.ticketType?.name || '-'}</td>
                  <td>
                    <span className={`status-badge ${ticket.status}`}>{ticket.status}</span>
                    {ticket.status === 'cancelled' && ticket.cancellationReason && (
                      <div className="status-details">
                        <small>Raison: {ticket.cancellationReason}</small>
                      </div>
                    )}
                    {ticket.status === 'refunded' && ticket.refundAmount && (
                      <div className="status-details">
                        <small>Montant: {ticket.refundAmount.toFixed(2)}€</small>
                      </div>
                    )}
                  </td>
                  <td>{ticket.entryCount}</td>
                  <td>
                    <div className="ticket-actions">
                      {ticket.status === 'active' && (
                        <>
                          <button
                            className="btn btn-secondary"
                            onClick={() => handleTicketStatus(ticket.id, 'blocked')}
                          >
                            Bloquer
                          </button>
                          <button
                            className="btn btn-warning"
                            onClick={() => openCancelModal(ticket)}
                          >
                            Annuler
                          </button>
                          <button
                            className="btn btn-danger"
                            onClick={() => openRefundModal(ticket)}
                          >
                            Rembourser
                          </button>
                        </>
                      )}
                      {ticket.status === 'blocked' && (
                        <button
                          className="btn btn-primary"
                          onClick={() => handleTicketStatus(ticket.id, 'active')}
                        >
                          Réactiver
                        </button>
                      )}
                      {(ticket.status === 'cancelled' || ticket.status === 'refunded') && (
                        <span className="text-muted">Terminé</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Utilisateurs</h3>
            <p>{stats?.totalUsers ?? 0}</p>
          </div>
          <div className="stat-card">
            <h3>Organisateurs</h3>
            <p>{stats?.totalOrganizers ?? 0}</p>
          </div>
          <div className="stat-card">
            <h3>Admins</h3>
            <p>{stats?.totalAdmins ?? 0}</p>
          </div>
          <div className="stat-card">
            <h3>Scanners</h3>
            <p>{stats?.totalScanners ?? 0}</p>
          </div>
          <div className="stat-card">
            <h3>Événements</h3>
            <p>{stats?.totalEvents ?? 0}</p>
          </div>
          <div className="stat-card">
            <h3>Tickets</h3>
            <p>{stats?.totalTickets ?? 0}</p>
          </div>
          <div className="stat-card">
            <h3>Chiffre d'affaires</h3>
            <p>{(stats?.revenue ?? 0).toFixed(2)}€</p>
          </div>
          <div className="stat-card">
            <h3>Scans</h3>
            <p>{stats?.scansCount ?? 0}</p>
          </div>
        </div>
      )}

      {/* Modal Annulation */}
      {showCancelModal && (
        <div className="modal-overlay" onClick={() => setShowCancelModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Annuler le ticket</h2>
            <p>
              Ticket: <strong>{selectedTicket?.ticketNumber}</strong>
            </p>
            <p>
              Événement: <strong>{selectedTicket?.event?.title}</strong>
            </p>
            <div className="form-group">
              <label>Raison de l'annulation:</label>
              <textarea
                value={cancellationReason}
                onChange={(e) => setCancellationReason(e.target.value)}
                placeholder="Entrez la raison de l'annulation..."
                rows={4}
              />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowCancelModal(false)}>
                Annuler
              </button>
              <button className="btn btn-warning" onClick={handleCancelTicket}>
                Confirmer l'annulation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Remboursement */}
      {showRefundModal && (
        <div className="modal-overlay" onClick={() => setShowRefundModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Rembourser le ticket</h2>
            <p>
              Ticket: <strong>{selectedTicket?.ticketNumber}</strong>
            </p>
            <p>
              Événement: <strong>{selectedTicket?.event?.title}</strong>
            </p>
            <p>
              Prix d'achat: <strong>{selectedTicket?.price.toFixed(2)}€</strong>
            </p>
            <div className="form-group">
              <label>Montant du remboursement (€):</label>
              <input
                type="number"
                value={refundAmount}
                onChange={(e) => setRefundAmount(parseFloat(e.target.value) || 0)}
                min="0"
                max={selectedTicket?.price}
                step="0.01"
              />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowRefundModal(false)}>
                Annuler
              </button>
              <button className="btn btn-danger" onClick={handleRefundTicket}>
                Confirmer le remboursement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
