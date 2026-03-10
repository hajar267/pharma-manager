import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useVente } from '../hooks/useVentes';
import { Medicament } from '../types';
import { ArrowLeft, FileText, CheckCircle, XCircle, Clock } from 'lucide-react';

const statusConfig = (statut: string) => {
  if (statut === 'COMPLETEE') return { icon: <CheckCircle size={16} />, color: '#059669', bg: '#d1fae5', border: '#6ee7b7' };
  if (statut === 'ANNULEE') return { icon: <XCircle size={16} />, color: '#dc2626', bg: '#fee2e2', border: '#fca5a5' };
  return { icon: <Clock size={16} />, color: '#d97706', bg: '#fef3c7', border: '#fcd34d' };
};

const VenteDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data: vente, isLoading, error } = useVente(Number(id));

  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: '12px' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '3px solid #e2e8f0', borderTopColor: '#6366f1', animation: 'spin 0.8s linear infinite' }} />
        <span style={{ color: '#94a3b8', fontSize: '14px' }}>Chargement...</span>
      </div>
    );
  }

  if (error || !vente) {
    return (
      <div style={{ padding: '20px', background: '#fef2f2', borderRadius: '12px', border: '1px solid #fecaca' }}>
        <p style={{ color: '#dc2626', margin: '0 0 12px' }}>Erreur lors du chargement.</p>
        <Link to="/ventes" style={{ color: '#dc2626', fontWeight: 600 }}>← Retour à la liste</Link>
      </div>
    );
  }

  const sc = statusConfig(vente.statut);

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' }}>
        <div>
          <Link
            to="/ventes"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#64748b', fontSize: '13px', textDecoration: 'none', marginBottom: '8px', fontWeight: 500 }}
          >
            <ArrowLeft size={14} /> Retour aux ventes
          </Link>
          <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileText size={24} color="#6366f1" />
            Vente {vente.reference}
          </h1>
          <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: '14px' }}>
            {new Date(vente.date_vente).toLocaleString('fr-FR', { dateStyle: 'full', timeStyle: 'short' })}
          </p>
        </div>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          padding: '8px 16px', borderRadius: '20px',
          background: sc.bg, color: sc.color,
          border: `1.5px solid ${sc.border}`, fontWeight: 700, fontSize: '13px',
        }}>
          {sc.icon} {vente.statut}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '24px' }}>
        {/* Left info panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
            <h3 style={{ fontSize: '13px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 16px' }}>
              Résumé
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '2px' }}>Articles</div>
                <div style={{ fontWeight: 700, color: '#0f172a' }}>{vente.lignes.length} produit{vente.lignes.length !== 1 ? 's' : ''}</div>
              </div>
              <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '12px' }}>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>Total TTC</div>
                <div style={{ fontSize: '28px', fontWeight: 900, color: '#0f172a' }}>{vente.total_ttc} DH</div>
              </div>
            </div>
          </div>

          {vente.notes && (
            <div style={{ background: '#fefce8', border: '1px solid #fde68a', borderRadius: '16px', padding: '16px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#92400e', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Notes</div>
              <p style={{ color: '#78350f', fontSize: '13px', margin: 0, fontStyle: 'italic', lineHeight: 1.6 }}>{vente.notes}</p>
            </div>
          )}
        </div>

        {/* Right - line items */}
        <div style={{ background: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <div style={{ padding: '20px 24px', borderBottom: '1px solid #f1f5f9' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', margin: 0 }}>Articles vendus</h3>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                {['Médicament', 'Qté', 'Prix Unit.', 'Sous-total'].map((h, i) => (
                  <th key={h} style={{
                    padding: '12px 20px',
                    textAlign: i === 0 ? 'left' : 'right',
                    fontSize: '11px', fontWeight: 700, color: '#64748b',
                    textTransform: 'uppercase', letterSpacing: '0.06em',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {vente.lignes.map((ligne, idx) => (
                <tr key={ligne.id} style={{ borderTop: '1px solid #f1f5f9', background: idx % 2 === 0 ? 'white' : '#fafafa' }}>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '14px' }}>
                      {typeof ligne.medicament === 'object' ? (ligne.medicament as Medicament).nom : ligne.medicament_nom}
                    </div>
                    {typeof ligne.medicament === 'object' && (ligne.medicament as Medicament).dci && (
                      <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                        {(ligne.medicament as Medicament).dci}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'right', color: '#374151', fontSize: '14px' }}>
                    {ligne.quantite}
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'right', color: '#374151', fontSize: '14px' }}>
                     {ligne.prix_unitaire} DH
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'right', fontWeight: 700, color: '#0f172a', fontSize: '14px' }}>
                     {ligne.sous_total} DH
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ borderTop: '2px solid #e2e8f0', background: '#f8fafc' }}>
                <td colSpan={3} style={{ padding: '16px 20px', textAlign: 'right', fontWeight: 700, fontSize: '14px', color: '#374151' }}>
                  Total TTC
                </td>
                <td style={{ padding: '16px 20px', textAlign: 'right', fontWeight: 900, fontSize: '18px', color: '#6366f1' }}>
                  {vente.total_ttc} DH
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};

export default VenteDetailPage;
