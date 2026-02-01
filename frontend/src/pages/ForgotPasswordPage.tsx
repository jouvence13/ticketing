import React, { useState } from 'react';
import { authService } from '../services/api';
import '../styles/Auth.css';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const response = await authService.requestPasswordReset(email);
      setMessage(response.message || 'Si un compte existe, un email a été envoyé');
      if (response.resetToken) {
        setMessage(`${response.message} (Token: ${response.resetToken})`);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Une erreur s\'est produite');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Mot de passe oublié</h1>
        {error && <div className="error-message">{error}</div>}
        {message && <div className="success-message">{message}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="votre@email.com"
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Chargement...' : 'Envoyer le lien'}
          </button>
        </form>
      </div>
    </div>
  );
};
