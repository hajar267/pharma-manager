import React, { useState } from 'react';
import { useVentes } from '../hooks/useVentes';
import { ShoppingCart, FileText, Ban, Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import NouvelleVenteForm from '../components/ventes/NouvelleVenteForm';

/** Shape of a new vente payload sent to the API. */
interface NouvelleVentePayload {
  lignes: { medicament: number; quantite: number }[];
  notes?: string;
}

const statusStyle = (statut: string): React.CSSProperties => {
  if (statut === 'COMPLETEE') return { color: '#059669', background: '#d1fae5' };
  if (statut === 'ANNULEE') return { color: '#dc2626', background: '#fee2e2' };
  return { color: '#d97706', background: '#fef3c7' };
};

const VentesPage: React.FC = () => {
  const [params, setParams] = useState({ page: 1 });
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { data, isLoading, isError, cancelVente, createVente, isCreating } = useVentes(params);

  const handleCancel = async (id: number) => {
    if (window.confirm('Annuler cette vente ? Le stock sera restauré.')) {
      await cancelVente(id);
    }
  };

  const handleCreateVente = async (formData: NouvelleVentePayload) => {
    try {
      await createVente(formData);
      setIsFormOpen(false);
    } catch (err) {
      const axiosErr = err as { response?: { data?: { detail?: string } } };
      alert(axiosErr.response?.data?.detail || 'Erreur lors de la création de la vente');
    }
  };

  if (isError) return (
    <div style={{ padding: '16px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', color: '#dc2626' }}>
      Erreur lors du chargement des ventes.
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShoppingCart size={24} color="#10b981" /> Ventes
          </h1>
          <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: '14px' }}>
            {data?.count ?? '…'} vente{(data?.count ?? 0) !== 1 ? 's' : ''} au total
          </p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 20px',
            borderRadius: '10px', background: 'linear-gradient(135deg, #10b981, #059669)',
            color: 'white', border: 'none', fontSize: '13px', fontWeight: 700, cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(16,185,129,0.35)',
          }}
        >
          <Plus size={15} /> Nouvelle Vente
        </button>
      </div>

      {/* Table */}
      <div style={{ background: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                {['Référence', 'Date', 'Articles', 'Total TTC', 'Statut', 'Actions'].map((h, i) => (
                  <th key={h} style={{
                    padding: '12px 20px',
                    textAlign: i >= 2 && i <= 3 ? 'right' : i === 4 ? 'center' : i === 5 ? 'right' : 'left',
                    fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [1, 2, 3, 4, 5].map(i => (
                  <tr key={i}>
                    <td colSpan={6} style={{ padding: '16px 20px' }}>
                      <div style={{ height: '20px', background: '#f1f5f9', borderRadius: '6px' }} />
                    </td>
                  </tr>
                ))
              ) : data?.results.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '48px', textAlign: 'center', color: '#94a3b8', fontSize: '14px' }}>
                    Aucune vente enregistrée.
                  </td>
                </tr>
              ) : data?.results.map((vente, idx) => (
                <tr
                  key={vente.id}
                  style={{
                    borderBottom: '1px solid #f1f5f9',
                    background: idx % 2 === 0 ? 'white' : '#fafafa',
                    transition: 'background 0.1s',
                  }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#f0fdf4'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = idx % 2 === 0 ? 'white' : '#fafafa'}
                >
                  <td style={{ padding: '14px 20px' }}>
                    <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#0f172a', fontSize: '13px' }}>
                      {vente.reference}
                    </span>
                  </td>
                  <td style={{ padding: '14px 20px', color: '#374151', fontSize: '13px' }}>
                    {format(new Date(vente.date_vente), 'dd/MM/yyyy HH:mm')}
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'right', color: '#374151', fontSize: '13px' }}>
                    {vente.lignes.length} article{vente.lignes.length !== 1 ? 's' : ''}
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'right', fontWeight: 800, fontSize: '15px', color: '#0f172a' }}>
                    {vente.total_ttc} DH
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                    <span style={{
                      ...statusStyle(vente.statut),
                      display: 'inline-flex', alignItems: 'center',
                      padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 700,
                    }}>
                      {vente.statut}
                    </span>
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                      <Link
                        to={`/ventes/${vente.id}`}
                        style={{ padding: '6px', borderRadius: '6px', background: '#eff6ff', color: '#3b82f6', display: 'flex', alignItems: 'center' }}
                        title="Voir détails"
                      >
                        <FileText size={14} />
                      </Link>
                      {vente.statut === 'COMPLETEE' && (
                        <button
                          onClick={() => handleCancel(vente.id)}
                          style={{ padding: '6px', borderRadius: '6px', border: 'none', background: '#fef2f2', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                          title="Annuler"
                        >
                          <Ban size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {data && data.total_pages > 1 && (
          <div style={{
            padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            borderTop: '1px solid #e2e8f0', background: '#f8fafc',
          }}>
            <span style={{ color: '#64748b', fontSize: '13px' }}>{data.count} ventes</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                disabled={!data.previous}
                onClick={() => setParams(p => ({ ...p, page: p.page - 1 }))}
                style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: 'white', cursor: data.previous ? 'pointer' : 'not-allowed', opacity: data.previous ? 1 : 0.4, display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}
              >
                <ChevronLeft size={14} /> Préc.
              </button>
              <span style={{ fontSize: '13px', color: '#374151', fontWeight: 600 }}>
                {data.current_page} / {data.total_pages}
              </span>
              <button
                disabled={!data.next}
                onClick={() => setParams(p => ({ ...p, page: p.page + 1 }))}
                style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: 'white', cursor: data.next ? 'pointer' : 'not-allowed', opacity: data.next ? 1 : 0.4, display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}
              >
                Suiv. <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {isFormOpen && (
        <NouvelleVenteForm
          onSubmit={handleCreateVente}
          onClose={() => setIsFormOpen(false)}
          isLoading={isCreating}
        />
      )}
    </div>
  );
};

export default VentesPage;
