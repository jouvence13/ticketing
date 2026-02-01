import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { eventService, ticketService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  FaArrowLeft,
  FaCalendar,
  FaMapMarkerAlt,
  FaEuroSign,
  FaTicketAlt,
  FaClock,
  FaUser,
} from 'react-icons/fa';
import '../styles/EventDetails.css';

interface Event {
  id: number;
  title: string;
  description: string;
  date: string;
  location: string;
  price: number;
  totalTickets: number;
  ticketsSold: number;
  status: string;
  ticketTypes?: {
    id: number;
    name: string;
    price: number;
    totalTickets: number;
    ticketsSold: number;
    entryPolicy?: string;
    maxEntries?: number;
    validFrom?: string | null;
    validTo?: string | null;
  }[];
  organizer?: {
    id: number;
    name: string;
    email: string;
  };
}

export const EventDetailsPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [purchasing, setPurchasing] = useState(false);
  const [selectedTicketTypeId, setSelectedTicketTypeId] = useState<number | null>(null);

  const loadEvent = async () => {
    try {
      setLoading(true);
      console.log('Loading event with ID:', eventId);
      if (!eventId) {
        setError('ID événement manquant');
        setLoading(false);
        return;
      }
      const data = await eventService.getEventById(eventId);
      console.log('Event data received:', data);
      setEvent(data);
      if (data?.ticketTypes?.length) {
        setSelectedTicketTypeId(data.ticketTypes[0].id);
      }
      setError('');
    } catch (err: any) {
      console.error('Erreur:', err);
      setError(err.response?.data?.message || 'Erreur lors du chargement de l\'événement');
      setEvent(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvent();
  }, [eventId]);

  const handleBuyTickets = async () => {
    if (!user) {
      alert('Veuillez d\'abord vous connecter');
      navigate('/');
      return;
    }

    if (user.role === 'organizer') {
      alert('Les organisateurs ne peuvent pas acheter de tickets');
      return;
    }

    setPurchasing(true);
    try {
      await ticketService.buyTicket(eventId!, quantity, selectedTicketTypeId ? selectedTicketTypeId.toString() : undefined);
      alert(`${quantity} ticket(s) acheté(s) avec succès!`);
      setQuantity(1);
      loadEvent();
    } catch (err: any) {
      alert('Erreur: ' + (err.response?.data?.message || 'Erreur inconnue'));
    } finally {
      setPurchasing(false);
    }
  };

  const getAvailableTickets = () => {
    if (!event) return 0;
    const selectedType = event.ticketTypes?.find((t) => t.id === selectedTicketTypeId);
    if (selectedType) {
      return selectedType.totalTickets - selectedType.ticketsSold;
    }
    return event.totalTickets - event.ticketsSold;
  };

  const getTotalPrice = () => {
    if (!event) return 0;
    const selectedType = event.ticketTypes?.find((t) => t.id === selectedTicketTypeId);
    const price = selectedType?.price ?? event.price;
    return (price * quantity).toFixed(2);
  };

  if (loading) {
    return (
      <div className="event-details-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Chargement de l'événement...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="event-details-container">
        <button onClick={() => navigate(-1)} className="btn-back">
          <FaArrowLeft /> Retour
        </button>
        <div className="error-message">{error || 'Événement non trouvé'}</div>
      </div>
    );
  }

  const availableTickets = getAvailableTickets();
  const canBuy = availableTickets > 0 && new Date(event.date) > new Date();
  const selectedType = event.ticketTypes?.find((t) => t.id === selectedTicketTypeId);

  return (
    <div className="event-details-container">
      <button onClick={() => navigate(-1)} className="btn-back">
        <FaArrowLeft /> Retour
      </button>

      <div className="event-details-content">
        <div className="event-details-header">
          <div>
            <h1>{event.title}</h1>
            <p className="event-status">{event.status}</p>
          </div>
        </div>

        <div className="event-details-grid">
          <div className="event-details-main">
            <div className="event-description-box">
              <h2>Description</h2>
              <p>{event.description}</p>
            </div>

            <div className="event-info-grid">
              <div className="info-card">
                <FaCalendar className="icon" />
                <div>
                  <span className="label">Date</span>
                  <span className="value">
                    {new Date(event.date).toLocaleDateString('fr-FR', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </div>

              <div className="info-card">
                <FaClock className="icon" />
                <div>
                  <span className="label">Heure</span>
                  <span className="value">
                    {new Date(event.date).toLocaleTimeString('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>

              <div className="info-card">
                <FaMapMarkerAlt className="icon" />
                <div>
                  <span className="label">Lieu</span>
                  <span className="value">{event.location}</span>
                </div>
              </div>

              <div className="info-card">
                <FaUser className="icon" />
                <div>
                  <span className="label">Organisateur</span>
                  <span className="value">{event.organizer?.name || 'N/A'}</span>
                </div>
              </div>
            </div>

            <div className="tickets-info">
              <h2>Disponibilité des tickets</h2>
              <div className="tickets-stats">
                <div className="stat-item">
                  <span className="stat-label">Tickets vendus</span>
                  <span className="stat-value">
                    {selectedType ? `${selectedType.ticketsSold}/${selectedType.totalTickets}` : `${event.ticketsSold}/${event.totalTickets}`}
                  </span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Disponibles</span>
                  <span className="stat-value available">{availableTickets}</span>
                </div>
              </div>
              <div className="progress-bar-large">
                <div
                  className="progress-fill-large"
                  style={{
                    width: `${selectedType
                      ? (selectedType.totalTickets === 0 ? 0 : (selectedType.ticketsSold / selectedType.totalTickets) * 100)
                      : (event.totalTickets === 0 ? 0 : (event.ticketsSold / event.totalTickets) * 100)}%`,
                  }}
                ></div>
              </div>
            </div>
          </div>

          <div className="event-details-sidebar">
            <div className="ticket-purchase-card">
              <div className="price-section">
                <span className="price-label">Prix par ticket</span>
                <span className="price-value">
                  <FaEuroSign /> {(selectedType?.price ?? event.price).toFixed(2)}
                </span>
              </div>

              {event.ticketTypes && event.ticketTypes.length > 0 && (
                <div className="ticket-type-section">
                  <label htmlFor="ticketType">Type de billet</label>
                  <select
                    id="ticketType"
                    value={selectedTicketTypeId ?? ''}
                    onChange={(e) => setSelectedTicketTypeId(parseInt(e.target.value))}
                    disabled={purchasing}
                  >
                    {event.ticketTypes.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name} • {type.price.toFixed(2)}€
                      </option>
                    ))}
                  </select>
                  {selectedType && (
                    <small className="ticket-type-meta">
                      Disponible: {selectedType.totalTickets - selectedType.ticketsSold}
                    </small>
                  )}
                </div>
              )}

              {canBuy ? (
                <>
                  <div className="quantity-section">
                    <label htmlFor="quantity">Nombre de tickets</label>
                    <div className="quantity-input">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={purchasing}
                      >
                        −
                      </button>
                      <input
                        id="quantity"
                        type="number"
                        min="1"
                        max={availableTickets}
                        value={quantity}
                        onChange={(e) =>
                          setQuantity(Math.min(availableTickets, Math.max(1, parseInt(e.target.value) || 1)))
                        }
                        disabled={purchasing}
                      />
                      <button
                        onClick={() => setQuantity(Math.min(availableTickets, quantity + 1))}
                        disabled={purchasing}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="total-section">
                    <div className="total-item">
                      <span>Sous-total</span>
                      <span className="total-value">{getTotalPrice()}€</span>
                    </div>
                    <div className="total-item">
                      <span>Frais</span>
                      <span className="total-value">Gratuit</span>
                    </div>
                    <div className="total-item total-price">
                      <span>Total</span>
                      <span className="total-value">{getTotalPrice()}€</span>
                    </div>
                  </div>

                  <button
                    onClick={handleBuyTickets}
                    className="btn btn-primary btn-buy"
                    disabled={purchasing || quantity === 0}
                  >
                    <FaTicketAlt />
                    {purchasing ? 'Traitement...' : 'Acheter maintenant'}
                  </button>

                  <p className="ticket-info">
                    Vous avez <strong>{availableTickets}</strong> tickets disponibles au maximum
                  </p>
                </>
              ) : (
                <div className="no-purchase">
                  {!canBuy && availableTickets === 0 ? (
                    <>
                      <p className="sold-out-message">Complet</p>
                      <p className="sold-out-text">Cet événement est complet</p>
                    </>
                  ) : (
                    <>
                      <p className="event-finished-message">Événement terminé</p>
                      <p className="event-finished-text">Cet événement n'est plus disponible</p>
                    </>
                  )}
                </div>
              )}

              <div className="security-info">
                <p>Paiement sécurisé • Tickets numériques • Confirmation par email</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
