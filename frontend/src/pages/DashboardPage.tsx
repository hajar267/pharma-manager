import React from 'react';
import { Link } from 'react-router-dom';
import { useDashboard } from '../hooks/useDashboard';
import { Package, AlertTriangle, ShoppingCart, TrendingUp, ArrowUpRight } from 'lucide-react';

const card = (
  title: string,
  value: string | number,
  sub: string,
  icon: React.ReactNode,
  accent: string,
  alert = false,
) => (
  <div
    key={title}
    style={{
      background: 'white',
      borderRadius: '16px',
      padding: '24px',
      boxShadow: alert ? `0 0 0 2px #f59e0b, 0 4px 20px rgba(245,158,11,0.12)` : '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)',
      display: 'flex',
      flexDirection: 'column' as const,
      gap: '16px',
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div
        style={{
          width: '44px', height: '44px', borderRadius: '12px',
          background: accent, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        {icon}
      </div>
      {alert && (
        <span style={{
          fontSize: '11px', fontWeight: 700, color: '#d97706',
          background: '#fef3c7', padding: '3px 8px', borderRadius: '20px',
        }}>
          ALERTE
        </span>
      )}
    </div>
    <div>
      <div style={{ fontSize: '28px', fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>{title}</div>
    </div>
    <div style={{ fontSize: '12px', color: '#94a3b8', borderTop: '1px solid #f1f5f9', paddingTop: '12px' }}>
      {sub}
    </div>
  </div>
);

const DashboardPage: React.FC = () => {
  const { data: stats, isLoading, isError } = useDashboard();

  if (isLoading) {
    return (
      <div>
        <div style={{ height: '32px', background: '#e2e8f0', borderRadius: '8px', width: '200px', marginBottom: '24px' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
          {[1, 2, 3, 4].map(i => (
            <div key={i} style={{ height: '160px', background: '#e2e8f0', borderRadius: '16px', animation: 'pulse 1.5s infinite' }} />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div style={{ padding: '16px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', color: '#dc2626' }}>
        Erreur lors du chargement des statistiques.
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
          Tableau de bord
        </h1>
        <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: '14px' }}>
          Vue d'ensemble de votre pharmacie
        </p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '32px' }}>
        {card(
          'Médicaments',
          stats?.total_medicaments || 0,
          'Total en catalogue',
          <Package size={22} color="#3b82f6" />,
          '#eff6ff',
        )}
        {card(
          'Alertes Stock',
          stats?.alertes_stock || 0,
          'Produits en stock critique',
          <AlertTriangle size={22} color="#d97706" />,
          '#fef3c7',
          (stats?.alertes_stock || 0) > 0,
        )}
        {card(
          'Ventes du jour',
          stats?.ventes_aujourdhui || 0,
          'Transactions traitées',
          <ShoppingCart size={22} color="#10b981" />,
          '#ecfdf5',
        )}
        {card(
          "Chiffre d'affaire",
          `${stats?.chiffre_affaire_aujourdhui || '0.00'} DH`,
          "Recettes d'aujourd'hui",
          <TrendingUp size={22} color="#8b5cf6" />,
          '#f5f3ff',
        )}
      </div>

      {/* Lower panels */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div style={{
          background: 'white', borderRadius: '16px', padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a', margin: 0 }}>Ventes récentes</h3>
            <Link to="/ventes" style={{
              display: 'flex', alignItems: 'center', gap: '4px',
              fontSize: '12px', color: '#6366f1', textDecoration: 'none', fontWeight: 600,
            }}>
              Voir tout <ArrowUpRight size={13} />
            </Link>
          </div>
          <div style={{
            textAlign: 'center', padding: '32px 0', color: '#94a3b8', fontSize: '13px',
            border: '2px dashed #e2e8f0', borderRadius: '10px',
          }}>
            Les ventes du jour apparaîtront ici.
          </div>
        </div>

        <div style={{
          background: 'white', borderRadius: '16px', padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a', margin: 0 }}>Top médicaments</h3>
            <Link to="/medicaments" style={{
              display: 'flex', alignItems: 'center', gap: '4px',
              fontSize: '12px', color: '#6366f1', textDecoration: 'none', fontWeight: 600,
            }}>
              Catalogue <ArrowUpRight size={13} />
            </Link>
          </div>
          <div style={{
            textAlign: 'center', padding: '32px 0', color: '#94a3b8', fontSize: '13px',
            border: '2px dashed #e2e8f0', borderRadius: '10px',
          }}>
            Analyse des ventes à venir.
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
