import React, { useEffect, useState } from 'react';
import { ticketService } from '../services/api';
import '../styles/MyTickets.css';

interface TicketEvent {
  id: number;
  title: string;
  date: string;
  location: string;
}

interface Ticket {
  id: number;
  ticketNumber: string;
  qrCode: string;
  isScanned: boolean;
  scannedAt?: string | null;
  entryCount?: number;
  lastScannedAt?: string | null;
  price: number;
  purchaseDate: string;
  event: TicketEvent;
  ticketType?: {
    id: number;
    name: string;
    entryPolicy?: string;
    maxEntries?: number;
  } | null;
}

export const MyTicketsPage: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dynamicQrMap, setDynamicQrMap] = useState<Record<number, string>>({});
  const [qrLoading, setQrLoading] = useState<number | null>(null);

  const loadTickets = async () => {
    try {
      setLoading(true);
      const data = await ticketService.getUserTickets();
      setTickets(data);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Erreur lors du chargement des tickets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const refreshQr = async (ticketId: number) => {
    try {
      setQrLoading(ticketId);
      const data = await ticketService.getDynamicQr(ticketId.toString());
      setDynamicQrMap((prev) => ({ ...prev, [ticketId]: data.qrCode }));
    } catch (err) {
      console.error(err);
      setError('Erreur lors du chargement du QR dynamique');
    } finally {
      setQrLoading(null);
    }
  };

  const getStatus = (ticket: Ticket) => {
    if (ticket.isScanned) return { label: 'Utilisé', className: 'used' };
    const eventDate = new Date(ticket.event.date);
    if (eventDate < new Date()) return { label: 'Expiré', className: 'expired' };
    return { label: 'Valide', className: 'valid' };
  };

  if (loading) {
    return (
      <div className="my-tickets-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Chargement de vos tickets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="my-tickets-container">
      <div className="my-tickets-header">
        <h1>Mes tickets</h1>
        <p>Retrouvez vos billets et leurs QR codes</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {tickets.length === 0 ? (
        <div className="empty-state">
          <p>Vous n'avez pas encore acheté de tickets.</p>
        </div>
      ) : (
        <div className="tickets-grid">
          {tickets.map((ticket) => {
            const status = getStatus(ticket);
            return (
              <div key={ticket.id} className="ticket-card">
                <div className="ticket-header">
                  <h3>{ticket.event.title}</h3>
                  <span className={`ticket-status ${status.className}`}>{status.label}</span>
                </div>

                <div className="ticket-info">
                  <div className="ticket-meta">
                    <p><strong>Date :</strong> {new Date(ticket.event.date).toLocaleDateString('fr-FR')}</p>
                    <p><strong>Lieu :</strong> {ticket.event.location}</p>
                    {ticket.ticketType?.name && (
                      <p><strong>Type :</strong> {ticket.ticketType.name}</p>
                    )}
                    <p><strong>Prix :</strong> {ticket.price}€</p>
                    <p><strong>Numéro :</strong> {ticket.ticketNumber}</p>
                    <p><strong>Achat :</strong> {new Date(ticket.purchaseDate).toLocaleString('fr-FR')}</p>
                    {typeof ticket.entryCount === 'number' && ticket.ticketType?.maxEntries && (
                      <p><strong>Entrées :</strong> {ticket.entryCount}/{ticket.ticketType.maxEntries}</p>
                    )}
                  </div>

                  <div className="ticket-qr">
                    <img src={dynamicQrMap[ticket.id] || ticket.qrCode} alt={`QR ${ticket.ticketNumber}`} />
                  </div>
                </div>

                <div className="ticket-actions">
                  <button
                    className="btn btn-secondary"
                    onClick={() => refreshQr(ticket.id)}
                    disabled={qrLoading === ticket.id}
                  >
                    {qrLoading === ticket.id ? 'Génération...' : 'Rafraîchir QR'}
                  </button>
                </div>

                {ticket.isScanned && ticket.scannedAt && (
                  <div className="ticket-scan-info">
                    Scanné le {new Date(ticket.scannedAt).toLocaleString('fr-FR')}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
