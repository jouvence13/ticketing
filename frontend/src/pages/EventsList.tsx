import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventService, favoriteService } from '../services/api';
import { FaCalendar, FaMapMarkerAlt, FaEuroSign, FaTicketAlt, FaClock, FaPlus, FaArrowLeft } from 'react-icons/fa';
import '../styles/EventsList.css';

interface Event {
  id: number;
  title: string;
  description: string;
  date: string;
  location: string;
  price: number;
  totalTickets: number;
  ticketsSold: number;
  image?: string;
  category?: string;
  rating?: number;
  reviewCount?: number;
  isFavorite?: boolean;
  status?: string;
  organizer?: {
    id: number;
    name: string;
    email: string;
  };
}

type SortType = 'date' | 'price-asc' | 'price-desc' | 'rating' | 'popular';
type CategoryType = 'all' | 'musique' | 'sport' | 'cinema' | 'art' | 'autre';

export const EventsList: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>('all');
  const [sortBy, setSortBy] = useState<SortType>('date');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [favoriteLoading, setFavoriteLoading] = useState<number | null>(null);

  const itemsPerPage = 9;
  const navigate = useNavigate();

  // Catégories disponibles
  const categories: { value: CategoryType; label: string }[] = [
    { value: 'all', label: 'Tous les événements' },
    { value: 'musique', label: 'Musique' },
    { value: 'sport', label: 'Sport' },
    { value: 'cinema', label: 'Cinéma' },
    { value: 'art', label: 'Art' },
    { value: 'autre', label: 'Autre' },
  ];

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    filterAndSortEvents();
    setCurrentPage(1);
  }, [events, searchQuery, selectedCategory, sortBy, priceRange]);

  const loadEvents = async () => {
    try {
      const data = await eventService.getEvents();
      setEvents(data);
      setError('');
    } catch (err: any) {
      setError('Erreur lors du chargement des événements');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortEvents = () => {
    let result = [...events];

    // Filtre par recherche
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (event) =>
          event.title.toLowerCase().includes(query) ||
          event.description.toLowerCase().includes(query) ||
          event.location.toLowerCase().includes(query)
      );
    }

    // Filtre par catégorie
    if (selectedCategory !== 'all') {
      result = result.filter((event) => event.category === selectedCategory);
    }

    // Filtre par prix
    result = result.filter(
      (event) => event.price >= priceRange.min && event.price <= priceRange.max
    );

    // Tri
    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'popular':
        result.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));
        break;
      case 'date':
      default:
        result.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        break;
    }

    setFilteredEvents(result);
  };

  const toggleFavorite = async (event: Event, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      setFavoriteLoading(event.id);
      if (event.isFavorite) {
        await favoriteService.removeFavorite(event.id.toString());
      } else {
        await favoriteService.addFavorite(event.id.toString());
      }
      
      // Mettre à jour l'état local
      setEvents((prevEvents) =>
        prevEvents.map((e) =>
          e.id === event.id ? { ...e, isFavorite: !e.isFavorite } : e
        )
      );
    } catch (err) {
      console.error('Erreur lors de la modification du favori', err);
    } finally {
      setFavoriteLoading(null);
    }
  };

  const getAvailableTickets = (event: Event) => {
    return event.totalTickets - event.ticketsSold;
  };

  const getProgressPercentage = (sold: number, total: number) => {
    return total === 0 ? 0 : Math.round((sold / total) * 100);
  };

  const isEventUpcoming = (date: string) => {
    return new Date(date) > new Date();
  };

  const getCategoryBadge = (category?: string) => {
    const categoryLabels: Record<string, string> = {
      musique: 'Musique',
      sport: 'Sport',
      cinema: 'Cinéma',
      art: 'Art',
      autre: 'Autre',
    };
    return categoryLabels[category || 'autre'] || 'Autre';
  };

  // Pagination
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedEvents = filteredEvents.slice(startIndex, endIndex);
  const totalPages = Math.ceil(filteredEvents.length / itemsPerPage);

  if (loading) {
    return (
      <div className="events-list-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Chargement des événements...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="events-list-container">
      <div className="events-list-header">
        <div>
          <h1>Événements disponibles</h1>
          <p className="subtitle">Découvrez et achetez vos tickets</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Barre de recherche et filtres */}
      <div className="search-filter-section">
        <div className="search-bar">
          <FaPlus className="search-icon" />
          <input
            type="text"
            placeholder="Rechercher un événement..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        <button
          className={`filter-toggle ${showFilters ? 'active' : ''}`}
          onClick={() => setShowFilters(!showFilters)}
        >
          <FaArrowLeft /> Filtres
        </button>
      </div>

      {/* Panneau de filtres */}
      {showFilters && (
        <div className="filters-panel">
          <div className="filter-group">
            <h3>Catégorie</h3>
            <div className="category-buttons">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  className={`category-btn ${selectedCategory === cat.value ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat.value)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h3>Tri</h3>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortType)}
              className="sort-select"
            >
              <option value="date">Date (plus ancien d'abord)</option>
              <option value="price-asc">Prix (moins cher d'abord)</option>
              <option value="price-desc">Prix (plus cher d'abord)</option>
              <option value="rating">Note (meilleure d'abord)</option>
              <option value="popular">Popularité</option>
            </select>
          </div>

          <div className="filter-group">
            <h3>Gamme de prix</h3>
            <div className="price-range">
              <input
                type="number"
                min="0"
                max={priceRange.max}
                value={priceRange.min}
                onChange={(e) => setPriceRange({ ...priceRange, min: parseInt(e.target.value) || 0 })}
                placeholder="Min"
                className="price-input"
              />
              <span>-</span>
              <input
                type="number"
                min={priceRange.min}
                max="10000"
                value={priceRange.max}
                onChange={(e) => setPriceRange({ ...priceRange, max: parseInt(e.target.value) || 1000 })}
                placeholder="Max"
                className="price-input"
              />
            </div>
          </div>

          <button
            className="filter-reset-btn"
            onClick={() => {
              setSelectedCategory('all');
              setSortBy('date');
              setPriceRange({ min: 0, max: 1000 });
            }}
          >
            Réinitialiser les filtres
          </button>
        </div>
      )}

      {/* Résultats */}
      {filteredEvents.length === 0 ? (
        <div className="no-events">
          <div className="no-events-content">
            <div className="no-events-icon"></div>
            <h2>Aucun événement trouvé</h2>
            <p>Essayez de modifier vos critères de recherche ou vos filtres.</p>
          </div>
        </div>
      ) : (
        <>
          <div className="events-count">
            {filteredEvents.length} événement{filteredEvents.length > 1 ? 's' : ''} trouvé{filteredEvents.length > 1 ? 's' : ''}
          </div>

          <div className="events-grid">
            {paginatedEvents.map((event: Event) => (
              <div key={event.id} className="event-card" onClick={() => navigate(`/event/${event.id}`)}>
                {/* Image de couverture */}
                <div className="event-card-image">
                  {event.image ? (
                    <img src={event.image} alt={event.title} />
                  ) : (
                    <div className="no-image">Pas d'image</div>
                  )}

                  <div className="event-card-overlay">
                    <button
                      className={`favorite-btn ${event.isFavorite ? 'liked' : ''}`}
                      onClick={(e) => toggleFavorite(event, e)}
                      disabled={favoriteLoading === event.id}
                    >
                      {event.isFavorite ? <FaPlus /> : <FaArrowLeft />}
                    </button>

                    <span className="category-badge">{getCategoryBadge(event.category)}</span>
                  </div>
                </div>

                {/* Contenu de la carte */}
                <div className="event-card-body">
                  <h3 className="event-title">{event.title}</h3>

                  {/* Note et nombre d'avis */}
                  {event.rating !== undefined && event.rating > 0 && (
                    <div className="event-rating">
                      <div className="stars">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span
                            key={i}
                            className={`star ${i < Math.round(event.rating!) ? 'filled' : ''}`}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                      <span className="rating-text">
                        {event.rating.toFixed(1)} ({event.reviewCount || 0} avis)
                      </span>
                    </div>
                  )}

                  <p className="event-description">{event.description.substring(0, 100)}...</p>

                  <div className="event-details-compact">
                    <div className="detail-item">
                      <FaCalendar className="icon" />
                      <span>
                        {new Date(event.date).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </span>
                    </div>
                    <div className="detail-item">
                      <FaClock className="icon" />
                      <span>
                        {new Date(event.date).toLocaleTimeString('fr-FR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <div className="detail-item">
                      <FaMapMarkerAlt className="icon" />
                      <span>{event.location}</span>
                    </div>
                  </div>

                  <div className="event-footer-compact">
                    <span className="price">
                      <FaEuroSign /> {event.price.toFixed(2)}
                    </span>
                    <span className={`availability ${getAvailableTickets(event) > 0 ? 'available' : 'sold-out'}`}>
                      {getAvailableTickets(event) > 0
                        ? `${getAvailableTickets(event)} places`
                        : 'Complet'}
                    </span>
                  </div>

                  <div className="progress-container">
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${getProgressPercentage(event.ticketsSold, event.totalTickets)}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Footer de la carte */}
                <div className="event-card-footer">
                  {isEventUpcoming(event.date) && getAvailableTickets(event) > 0 ? (
                    <button className="btn btn-primary btn-full">
                      <FaTicketAlt /> Voir détails
                    </button>
                  ) : (
                    <button className="btn btn-disabled btn-full" disabled>
                      {getAvailableTickets(event) === 0 ? 'Complet' : 'Terminé'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="pagination-btn"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                Précédent
              </button>
              <div className="pagination-info">
                Page {currentPage} sur {totalPages}
              </div>
              <button
                className="pagination-btn"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
              >
                Suivant
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

