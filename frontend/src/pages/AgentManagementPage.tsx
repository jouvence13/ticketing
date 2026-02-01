import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/AgentManagement.css';

interface Agent {
  id: number;
  name: string;
  email: string;
  phone?: string;
  createdAt: string;
  agentPermissions: AgentPermission[];
}

interface AgentPermission {
  id: number;
  entryPoint: EntryPoint;
}

interface EntryPoint {
  id: number;
  name: string;
  description?: string;
  isActive: boolean;
  event: {
    id: number;
    title: string;
  };
}

interface Event {
  id: number;
  title: string;
}

const AgentManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [myEvents, setMyEvents] = useState<Event[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
  const [entryPoints, setEntryPoints] = useState<EntryPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'agents' | 'entryPoints'>('agents');
  
  // Form states
  const [showAgentForm, setShowAgentForm] = useState(false);
  const [newAgent, setNewAgent] = useState({ name: '', email: '', password: '', phone: '' });
  const [showEntryPointForm, setShowEntryPointForm] = useState(false);
  const [newEntryPoint, setNewEntryPoint] = useState({ name: '', description: '' });
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<number | null>(null);
  const [selectedEntryPoint, setSelectedEntryPoint] = useState<number | null>(null);

  useEffect(() => {
    fetchAgents();
    fetchMyEvents();
  }, []);

  useEffect(() => {
    if (selectedEventId) {
      fetchEntryPoints(selectedEventId);
    }
  }, [selectedEventId]);

  const fetchAgents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/agents/agents', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setAgents(data);
      } else {
        setError('Erreur lors du chargement des agents');
      }
    } catch (err) {
      setError('Erreur serveur');
    } finally {
      setLoading(false);
    }
  };

  const fetchMyEvents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/events/my-events', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setMyEvents(data);
        if (data.length > 0) {
          setSelectedEventId(data[0].id);
        }
      }
    } catch (err) {
      console.error('Erreur lors du chargement des événements');
    }
  };

  const fetchEntryPoints = async (eventId: number) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/agents/entry-points/event/${eventId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setEntryPoints(data);
      }
    } catch (err) {
      console.error('Erreur lors du chargement des points d\'entrée');
    }
  };

  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/agents/agents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newAgent),
      });

      if (response.ok) {
        setNewAgent({ name: '', email: '', password: '', phone: '' });
        setShowAgentForm(false);
        fetchAgents();
        alert('Agent créé avec succès');
      } else {
        const data = await response.json();
        alert(data.error || 'Erreur lors de la création');
      }
    } catch (err) {
      alert('Erreur serveur');
    }
  };

  const handleCreateEntryPoint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventId) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/agents/entry-points', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          eventId: selectedEventId,
          ...newEntryPoint,
        }),
      });

      if (response.ok) {
        setNewEntryPoint({ name: '', description: '' });
        setShowEntryPointForm(false);
        fetchEntryPoints(selectedEventId);
      } else {
        const data = await response.json();
        alert(data.error || 'Erreur lors de la création');
      }
    } catch (err) {
      alert('Erreur serveur');
    }
  };

  const handleToggleEntryPoint = async (id: number, isActive: boolean) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/agents/entry-points/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isActive: !isActive }),
      });

      if (response.ok && selectedEventId) {
        fetchEntryPoints(selectedEventId);
      }
    } catch (err) {
      alert('Erreur lors de la mise à jour');
    }
  };

  const handleDeleteEntryPoint = async (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce point d\'entrée ?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/agents/entry-points/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok && selectedEventId) {
        fetchEntryPoints(selectedEventId);
      }
    } catch (err) {
      alert('Erreur lors de la suppression');
    }
  };

  const handleAssignAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAgent || !selectedEntryPoint) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/agents/permissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          agentId: selectedAgent,
          entryPointId: selectedEntryPoint,
        }),
      });

      if (response.ok) {
        setShowAssignForm(false);
        setSelectedAgent(null);
        setSelectedEntryPoint(null);
        fetchAgents();
        if (selectedEventId) fetchEntryPoints(selectedEventId);
      } else {
        const data = await response.json();
        alert(data.error || 'Erreur lors de l\'assignation');
      }
    } catch (err) {
      alert('Erreur serveur');
    }
  };

  const handleRemoveAgent = async (agentId: number, entryPointId: number) => {
    if (!window.confirm('Retirer cet agent de ce point d\'entrée ?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `http://localhost:5000/api/agents/permissions/${agentId}/${entryPointId}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.ok) {
        fetchAgents();
        if (selectedEventId) fetchEntryPoints(selectedEventId);
      }
    } catch (err) {
      alert('Erreur lors du retrait');
    }
  };

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className="agent-management-container">
      <div className="agent-management-header">
        <h1>Gestion des Agents</h1>
        <button onClick={() => navigate(-1)} className="btn-back">
          Retour
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'agents' ? 'active' : ''}`}
          onClick={() => setActiveTab('agents')}
        >
          Agents ({agents.length})
        </button>
        <button
          className={`tab ${activeTab === 'entryPoints' ? 'active' : ''}`}
          onClick={() => setActiveTab('entryPoints')}
        >
          Points d'Entrée
        </button>
      </div>

      {activeTab === 'agents' && (
        <div className="agents-section">
          <div className="section-header">
            <h2>Liste des Agents (Scanners)</h2>
            <div>
              <button onClick={() => setShowAgentForm(true)} className="btn-primary" style={{ marginRight: '10px' }}>
                + Créer un Agent
              </button>
              <button onClick={() => setShowAssignForm(true)} className="btn-primary">
                Assigner à un Point d'Entrée
              </button>
            </div>
          </div>

          {showAgentForm && (
            <div className="modal-overlay" onClick={() => setShowAgentForm(false)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h3>Créer un Agent Scanner</h3>
                <form onSubmit={handleCreateAgent}>
                  <div className="form-group">
                    <label>Nom complet:</label>
                    <input
                      type="text"
                      value={newAgent.name}
                      onChange={(e) => setNewAgent({ ...newAgent, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email:</label>
                    <input
                      type="email"
                      value={newAgent.email}
                      onChange={(e) => setNewAgent({ ...newAgent, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Mot de passe:</label>
                    <input
                      type="password"
                      value={newAgent.password}
                      onChange={(e) => setNewAgent({ ...newAgent, password: e.target.value })}
                      required
                      minLength={6}
                    />
                  </div>
                  <div className="form-group">
                    <label>Téléphone (optionnel):</label>
                    <input
                      type="tel"
                      value={newAgent.phone}
                      onChange={(e) => setNewAgent({ ...newAgent, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn-primary">
                      Créer
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAgentForm(false);
                        setNewAgent({ name: '', email: '', password: '', phone: '' });
                      }}
                      className="btn-secondary"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {showAssignForm && (
            <div className="modal-overlay" onClick={() => setShowAssignForm(false)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h3>Assigner un Agent</h3>
                <form onSubmit={handleAssignAgent}>
                  <div className="form-group">
                    <label>Agent:</label>
                    <select
                      value={selectedAgent || ''}
                      onChange={(e) => setSelectedAgent(Number(e.target.value))}
                      required
                    >
                      <option value="">Sélectionner un agent</option>
                      {agents.map((agent) => (
                        <option key={agent.id} value={agent.id}>
                          {agent.name} ({agent.email})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Point d'Entrée:</label>
                    <select
                      value={selectedEntryPoint || ''}
                      onChange={(e) => setSelectedEntryPoint(Number(e.target.value))}
                      required
                    >
                      <option value="">Sélectionner un point d'entrée</option>
                      {entryPoints.map((ep) => (
                        <option key={ep.id} value={ep.id}>
                          {ep.name} - {ep.event.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn-primary">
                      Assigner
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAssignForm(false)}
                      className="btn-secondary"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="agents-list">
            {agents.length === 0 ? (
              <p>Aucun agent enregistré</p>
            ) : (
              agents.map((agent) => (
                <div key={agent.id} className="agent-card">
                  <div className="agent-info">
                    <h3>{agent.name}</h3>
                    <p className="agent-email">{agent.email}</p>
                    {agent.phone && <p className="agent-phone">{agent.phone}</p>}
                    <p className="agent-date">
                      Créé le {new Date(agent.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div className="agent-permissions">
                    <h4>Points d'Entrée Assignés:</h4>
                    {agent.agentPermissions.length === 0 ? (
                      <p className="no-permissions">Aucun point d'entrée assigné</p>
                    ) : (
                      <ul>
                        {agent.agentPermissions.map((perm) => (
                          <li key={perm.id}>
                            <span>
                              {perm.entryPoint.name} - {perm.entryPoint.event.title}
                            </span>
                            <button
                              onClick={() => handleRemoveAgent(agent.id, perm.entryPoint.id)}
                              className="btn-remove"
                            >
                              Retirer
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'entryPoints' && (
        <div className="entry-points-section">
          <div className="section-header">
            <div className="event-selector">
              <label>Événement:</label>
              <select
                value={selectedEventId || ''}
                onChange={(e) => setSelectedEventId(Number(e.target.value))}
              >
                {myEvents.map((event) => (
                  <option key={event.id} value={event.id}>
                    {event.title}
                  </option>
                ))}
              </select>
            </div>
            <button onClick={() => setShowEntryPointForm(true)} className="btn-primary">
              Créer un Point d'Entrée
            </button>
          </div>

          {showEntryPointForm && (
            <div className="modal-overlay" onClick={() => setShowEntryPointForm(false)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h3>Créer un Point d'Entrée</h3>
                <form onSubmit={handleCreateEntryPoint}>
                  <div className="form-group">
                    <label>Nom:</label>
                    <input
                      type="text"
                      value={newEntryPoint.name}
                      onChange={(e) =>
                        setNewEntryPoint({ ...newEntryPoint, name: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Description:</label>
                    <textarea
                      value={newEntryPoint.description}
                      onChange={(e) =>
                        setNewEntryPoint({ ...newEntryPoint, description: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn-primary">
                      Créer
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowEntryPointForm(false)}
                      className="btn-secondary"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="entry-points-list">
            {entryPoints.length === 0 ? (
              <p>Aucun point d'entrée pour cet événement</p>
            ) : (
              entryPoints.map((ep) => (
                <div key={ep.id} className="entry-point-card">
                  <div className="entry-point-header">
                    <h3>{ep.name}</h3>
                    <span className={`status ${ep.isActive ? 'active' : 'inactive'}`}>
                      {ep.isActive ? 'Actif' : 'Inactif'}
                    </span>
                  </div>
                  {ep.description && <p className="entry-point-description">{ep.description}</p>}
                  <div className="entry-point-agents">
                    <h4>Agents Assignés:</h4>
                    <p>Gestion des agents disponible dans l'onglet "Agents"</p>
                  </div>
                  <div className="entry-point-actions">
                    <button
                      onClick={() => handleToggleEntryPoint(ep.id, ep.isActive)}
                      className="btn-secondary"
                    >
                      {ep.isActive ? 'Désactiver' : 'Activer'}
                    </button>
                    <button
                      onClick={() => handleDeleteEntryPoint(ep.id)}
                      className="btn-danger"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentManagementPage;
