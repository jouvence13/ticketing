import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import '../styles/HomePage.css';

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
  image?: string;
  rating?: number;
  reviewCount?: number;
  category?: string;
}

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchFeaturedEvents();
  }, []);

  const fetchFeaturedEvents = async () => {
    try {
      setLoading(true);
      const response = await eventService.getEvents();
      // Afficher seulement les 5 premiers événements
      setEvents(response.slice(0, 5));
    } catch (err) {
      setError('Erreur lors du chargement des événements');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating: number | undefined) => {
    if (!rating || rating <= 0) return null;
    const fullStars = Math.floor(rating);
    const stars: JSX.Element[] = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <span key={i} className={`star ${i < fullStars ? 'filled' : ''}`}>
         ★
       </span>
      );
    }
    return <div className="stars">{stars}</div>;
  };

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>Découvrez les meilleurs événements</h1>
          <p>Trouvez et réservez vos événements favoris</p>
          <button className="btn-explore" onClick={() => navigate('/events')}>
            Voir tous les événements →
          </button>
        </div>
      </section>

      {/* Featured Events Section */}
      <section className="featured-section">
        <div className="section-header">
          <h2>Événements à la une</h2>
          <p>Les {Math.min(events.length, 5)} prochains événements</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="loading-spinner">Chargement des événements...</div>
        ) : events.length === 0 ? (
          <div className="no-events">
            <p>Aucun événement disponible pour le moment</p>
            <button onClick={() => navigate('/events')} className="btn-secondary">
              Voir tous les événements
            </button>
          </div>
        ) : (
          <div className="featured-grid">
            {events.map(event => {
              const availableTickets = event.totalTickets - event.ticketsSold;
              return (
                <div key={event.id} className="featured-card">
                  {/* Image */}
                  {event.image && (
                    <div className="featured-image">
                      <img src={event.image} alt={event.title} />
                    </div>
                  )}

                  {/* Category Badge */}
                  {event.category && (
                    <span className="category-badge">{event.category}</span>
                  )}

                  {/* Content */}
                  <div className="featured-content">
                    <h3>{event.title}</h3>
                    <p className="description">{event.description.substring(0, 100)}...</p>

                    {/* Rating */}
                    {event.rating && (
                      <div className="rating">
                        {renderStars(event.rating)}
                        <span className="rating-text">
                          {event.rating.toFixed(1)} ({event.reviewCount} avis)
                        </span>
                      </div>
                    )}

                    {/* Details */}
                    <div className="featured-details">
                      <div className="detail">
                        <span className="label">📅</span>
                        <span>{new Date(event.date).toLocaleDateString('fr-FR')}</span>
                      </div>
                      <div className="detail">
                        <span className="label">📍</span>
                        <span>{event.location}</span>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="featured-footer">
                      <div className="price">
                        {event.price}€
                      </div>
                      <div className="availability">
                        {availableTickets > 0 ? (
                          <span className="available">{availableTickets} places</span>
                        ) : (
                          <span className="sold-out">Complet</span>
                        )}
                      </div>
                    </div>

                    {/* Action Button */}
                    <button
                      className="btn-details"
                      onClick={() => navigate(`/event/${event.id}`)}
                    >
                      Voir détails
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <h2>Vous ne trouvez pas ce que vous cherchez?</h2>
        <p>Explorez notre catalogue complet avec des filtres avancés</p>
        <button className="btn-search" onClick={() => navigate('/events')}>
          Voir tous les événements
        </button>
      </section>
    </div>
  );
};
