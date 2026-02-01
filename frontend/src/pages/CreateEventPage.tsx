import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FaPlus, FaArrowLeft, FaCalendar, FaMapMarkerAlt, FaTicketAlt, FaEuroSign, FaFileAlt } from 'react-icons/fa';
import '../styles/CreateEvent.css';

interface FormData {
  title: string;
  description: string;
  date: string;
  location: string;
  totalTickets: string;
  price: string;
  imageUrl: string;
}

interface TicketTypeForm {
  name: string;
  price: string;
  totalTickets: string;
  entryPolicy: 'single' | 'per_day' | 'multiple';
  maxEntries: string;
  validFrom: string;
  validTo: string;
}

export const CreateEventPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [imagePreview, setImagePreview] = useState<string>('');
  const [ticketTypes, setTicketTypes] = useState<TicketTypeForm[]>([]);
  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    date: '',
    location: '',
    totalTickets: '',
    price: '',
    imageUrl: '',
  });

  if (user?.role !== 'organizer') {
    navigate('/');
    return null;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    setError('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImagePreview(result);
        setFormData(prev => ({
          ...prev,
          imageUrl: result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setFormData(prev => ({
      ...prev,
      imageUrl: url,
    }));
    if (url) {
      setImagePreview(url);
    }
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const hasTicketTypes = ticketTypes.length > 0;

      if (!formData.title.trim()) {
        throw new Error('Le titre est requis');
      }
      if (!formData.description.trim()) {
        throw new Error('La description est requise');
      }
      if (!formData.date) {
        throw new Error('La date est requise');
      }
      if (!formData.location.trim()) {
        throw new Error('Le lieu est requis');
      }
      if (!hasTicketTypes) {
        if (!formData.totalTickets || parseInt(formData.totalTickets) <= 0) {
          throw new Error('Le nombre de tickets doit être supérieur à 0');
        }
        if (!formData.price || parseFloat(formData.price) <= 0) {
          throw new Error('Le prix doit être supérieur à 0');
        }
      }

      if (hasTicketTypes) {
        ticketTypes.forEach((type, index) => {
          if (!type.name.trim()) {
            throw new Error(`Le nom du type de billet #${index + 1} est requis`);
          }
          if (!type.totalTickets || parseInt(type.totalTickets) <= 0) {
            throw new Error(`Le nombre de tickets du type #${index + 1} doit être supérieur à 0`);
          }
          if (!type.price || parseFloat(type.price) <= 0) {
            throw new Error(`Le prix du type #${index + 1} doit être supérieur à 0`);
          }
        });
      }

      const totalTicketsFromTypes = hasTicketTypes
        ? ticketTypes.reduce((sum, t) => sum + parseInt(t.totalTickets || '0'), 0)
        : parseInt(formData.totalTickets);

      const minPriceFromTypes = hasTicketTypes
        ? Math.min(...ticketTypes.map((t) => parseFloat(t.price || '0')))
        : parseFloat(formData.price);

      const eventData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        date: formData.date,
        location: formData.location.trim(),
        totalTickets: totalTicketsFromTypes,
        price: minPriceFromTypes,
        image: formData.imageUrl.trim() || null,
        ticketTypes: hasTicketTypes
          ? ticketTypes.map((t) => ({
              name: t.name.trim(),
              price: parseFloat(t.price),
              totalTickets: parseInt(t.totalTickets),
              entryPolicy: t.entryPolicy,
              maxEntries: parseInt(t.maxEntries || '1'),
              validFrom: t.validFrom || null,
              validTo: t.validTo || null,
            }))
          : [],
      };

      await eventService.createEvent(eventData);
      setSuccess('Événement créé avec succès!');
      
      setTimeout(() => {
        navigate('/my-events');
      }, 1500);
    } catch (err: any) {
      setError('Erreur: ' + (err.message || 'Erreur lors de la création'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-event-container">
      <div className="create-event-header">
        <button onClick={() => navigate(-1)} className="btn-back">
          <FaArrowLeft /> Retour
        </button>
        <h1><FaPlus /> Créer un nouvel événement</h1>
      </div>

      <form onSubmit={handleSubmit} className="create-event-form">
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="form-group">
          <label htmlFor="title">
            <span className="label-icon"></span>
            Titre de l'événement <span className="required">*</span>
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="ex: Concert d'été 2024"
            maxLength={100}
            disabled={loading}
          />
          <small>{formData.title.length}/100 caractères</small>
        </div>

        <div className="form-group">
          <label htmlFor="description">
            <span className="label-icon"><FaFileAlt /></span>
            Description <span className="required">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Décrivez votre événement en détail..."
            rows={4}
            maxLength={500}
            disabled={loading}
          />
          <small>{formData.description.length}/500 caractères</small>
        </div>

        <div className="form-group">
          <label>Image de l'événement</label>
          
          <div className="image-input-group">
            <div className="image-upload-section">
              <label htmlFor="imageFile" className="file-input-label">
                📁 Télécharger une image
              </label>
              <input
                type="file"
                id="imageFile"
                accept="image/*"
                onChange={handleFileChange}
                disabled={loading}
                className="file-input"
              />
            </div>

            <div className="image-url-section">
              <label htmlFor="imageUrl">Ou collez une URL d'image</label>
              <input
                type="url"
                id="imageUrl"
                name="imageUrl"
                value={formData.imageUrl}
                onChange={handleUrlChange}
                placeholder="https://exemple.com/image.jpg"
                disabled={loading}
              />
            </div>
          </div>

          {imagePreview && (
            <div className="image-preview">
              <img src={imagePreview} alt="Aperçu" onError={(e) => {
                (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="150"%3E%3Crect fill="%23ddd" width="200" height="150"/%3E%3Ctext x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="14" fill="%23999"%3EImage non disponible%3C/text%3E%3C/svg%3E';
              }} />
            </div>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="date">
              <span className="label-icon"><FaCalendar /></span>
              Date et heure <span className="required">*</span>
            </label>
            <input
              type="datetime-local"
              id="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="location">
              <span className="label-icon"><FaMapMarkerAlt /></span>
              Lieu <span className="required">*</span>
            </label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="ex: Stade Municipal"
              maxLength={100}
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="totalTickets">
              <span className="label-icon"><FaTicketAlt /></span>
              Nombre de tickets <span className="required">*</span>
            </label>
            <input
              type="number"
              id="totalTickets"
              name="totalTickets"
              value={formData.totalTickets}
              onChange={handleChange}
              placeholder="ex: 500"
              min="1"
              max="10000"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="price">
              <span className="label-icon"><FaEuroSign /></span>
              Prix par ticket (€) <span className="required">*</span>
            </label>
            <input
              type="number"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="ex: 15.99"
              min="0.01"
              step="0.01"
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Types de billets (optionnel)</label>
          {ticketTypes.map((type, index) => (
            <div key={index} className="ticket-type-row">
              <input
                type="text"
                placeholder="Nom (VIP, Standard...)"
                value={type.name}
                onChange={(e) =>
                  setTicketTypes((prev) =>
                    prev.map((t, i) => (i === index ? { ...t, name: e.target.value } : t))
                  )
                }
                disabled={loading}
              />
              <input
                type="number"
                placeholder="Prix"
                min="0.01"
                step="0.01"
                value={type.price}
                onChange={(e) =>
                  setTicketTypes((prev) =>
                    prev.map((t, i) => (i === index ? { ...t, price: e.target.value } : t))
                  )
                }
                disabled={loading}
              />
              <input
                type="number"
                placeholder="Quantité"
                min="1"
                value={type.totalTickets}
                onChange={(e) =>
                  setTicketTypes((prev) =>
                    prev.map((t, i) => (i === index ? { ...t, totalTickets: e.target.value } : t))
                  )
                }
                disabled={loading}
              />
              <select
                value={type.entryPolicy}
                onChange={(e) =>
                  setTicketTypes((prev) =>
                    prev.map((t, i) => (i === index ? { ...t, entryPolicy: e.target.value as TicketTypeForm['entryPolicy'] } : t))
                  )
                }
                disabled={loading}
              >
                <option value="single">Entrée unique</option>
                <option value="per_day">1 entrée / jour</option>
                <option value="multiple">Entrées multiples</option>
              </select>
              <input
                type="number"
                placeholder="Max entrées"
                min="1"
                value={type.maxEntries}
                onChange={(e) =>
                  setTicketTypes((prev) =>
                    prev.map((t, i) => (i === index ? { ...t, maxEntries: e.target.value } : t))
                  )
                }
                disabled={loading}
              />
              <input
                type="date"
                value={type.validFrom}
                onChange={(e) =>
                  setTicketTypes((prev) =>
                    prev.map((t, i) => (i === index ? { ...t, validFrom: e.target.value } : t))
                  )
                }
                disabled={loading}
              />
              <input
                type="date"
                value={type.validTo}
                onChange={(e) =>
                  setTicketTypes((prev) =>
                    prev.map((t, i) => (i === index ? { ...t, validTo: e.target.value } : t))
                  )
                }
                disabled={loading}
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setTicketTypes((prev) => prev.filter((_, i) => i !== index))}
                disabled={loading}
              >
                Supprimer
              </button>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() =>
              setTicketTypes((prev) => [
                ...prev,
                {
                  name: '',
                  price: '',
                  totalTickets: '',
                  entryPolicy: 'single',
                  maxEntries: '1',
                  validFrom: '',
                  validTo: '',
                },
              ])
            }
            disabled={loading}
          >
            Ajouter un type de billet
          </button>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/my-events')}
            className="btn btn-secondary"
            disabled={loading}
          >
            Annuler
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Création en cours...' : <><FaPlus /> Créer l'événement</>}
          </button>
        </div>
      </form>
    </div>
  );
};

