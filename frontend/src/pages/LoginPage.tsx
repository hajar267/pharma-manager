/// <reference types="vite/client" />
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Cross, Eye, EyeOff, AlertCircle } from 'lucide-react';

const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || '/api/v1/';
      const response = await axios.post(`${apiUrl}auth/token/`, { username, password });
      const { access, refresh } = response.data;
      login(access, refresh);
      navigate('/');
    } catch (err) {
      const axiosErr = err as { response?: { data?: { detail?: string } } };
      setError(axiosErr.response?.data?.detail || 'Nom d\'utilisateur ou mot de passe incorrect');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
    }}>
      {/* Left panel - branding */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px',
        color: 'white',
      }}>
        <div style={{ maxWidth: '400px', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '48px' }}>
            <div style={{
              width: '52px', height: '52px', borderRadius: '14px',
              background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(99,102,241,0.4)',
            }}>
              <Cross size={24} color="white" />
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 800 }}>PharmaManager</div>
              <div style={{ fontSize: '13px', color: '#64748b' }}>Système de gestion de pharmacie</div>
            </div>
          </div>

          <h1 style={{ fontSize: '36px', fontWeight: 800, lineHeight: 1.2, marginBottom: '16px' }}>
            Gérez votre pharmacie<br />
            <span style={{ color: '#6366f1' }}>efficacement.</span>
          </h1>
          <p style={{ color: '#64748b', fontSize: '15px', lineHeight: 1.7 }}>
            Suivi des stocks, gestion des ventes et des médicaments — tout en un seul endroit.
          </p>

          <div style={{ marginTop: '48px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {['Gestion des stocks en temps réel', 'Alertes de stock automatiques', 'Historique complet des ventes'].map(f => (
              <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#94a3b8', fontSize: '14px' }}>
                <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#6366f1', flexShrink: 0 }} />
                {f}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel - form */}
      <div style={{
        width: '460px',
        flexShrink: 0,
        background: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px 48px',
        boxShadow: '-20px 0 60px rgba(0,0,0,0.3)',
      }}>
        <div style={{ width: '100%', maxWidth: '340px' }}>
          <h2 style={{ fontSize: '26px', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>
            Connexion
          </h2>
          <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '32px' }}>
            Entrez vos identifiants pour accéder à l'application.
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
                Nom d'utilisateur
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="admin"
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: '8px',
                  border: '1.5px solid #e2e8f0', fontSize: '14px', outline: 'none',
                  transition: 'border-color 0.15s', boxSizing: 'border-box',
                }}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
                Mot de passe
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{
                    width: '100%', padding: '10px 42px 10px 14px', borderRadius: '8px',
                    border: '1.5px solid #e2e8f0', fontSize: '14px', outline: 'none',
                    transition: 'border-color 0.15s', boxSizing: 'border-box',
                  }}
                  onFocus={e => e.target.style.borderColor = '#6366f1'}
                  onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  style={{
                    position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 0,
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '10px 14px', borderRadius: '8px',
                background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', fontSize: '13px',
              }}>
                <AlertCircle size={15} />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: '100%', padding: '12px', borderRadius: '8px',
                background: isLoading ? '#a5b4fc' : 'linear-gradient(135deg, #3b82f6, #6366f1)',
                color: 'white', border: 'none', fontWeight: 700, fontSize: '14px',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 14px rgba(99,102,241,0.4)',
                transition: 'all 0.15s ease',
              }}
            >
              {isLoading ? 'Connexion en cours...' : 'Se connecter'}
            </button>
          </form>

          <div style={{
            marginTop: '28px', padding: '14px', borderRadius: '8px',
            background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: '12px', color: '#64748b',
          }}>
            <strong style={{ color: '#0f172a' }}>Identifiants par défaut :</strong><br />
            Utilisateur : <code style={{ color: '#6366f1' }}>admin</code> &nbsp;|&nbsp;
            Mot de passe : <code style={{ color: '#6366f1' }}>admin123</code>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
