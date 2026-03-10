import React, { useState } from 'react';
import { useMedicaments, useCategories } from '../hooks/useMedicaments';
import { Search, Plus, Download, Edit2, Trash2, AlertTriangle, Pill, ChevronLeft, ChevronRight } from 'lucide-react';
import { medicamentsApi } from '../api/medicamentsApi';
import MedicamentForm from '../components/medicaments/MedicamentForm';
import { Medicament } from '../types';

const badge = (text: string, color: string, bg: string) => (
  <span style={{
    display: 'inline-flex', alignItems: 'center', padding: '3px 10px',
    borderRadius: '20px', fontSize: '11px', fontWeight: 700,
    color, background: bg, letterSpacing: '0.03em',
  }}>
    {text}
  </span>
);

const MedicamentsPage: React.FC = () => {
  const [params, setParams] = useState({ page: 1, search: '', categorie: '', ordering: '-date_creation' });
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<Medicament | undefined>();

  const { data, isLoading, isError, deleteMedicament, createMedicament, updateMedicament, isCreating, isUpdating } = useMedicaments(params);
  const { data: categories } = useCategories();

  const handleFormSubmit = async (formData: Partial<Medicament>) => {
    if (editingMed) await updateMedicament({ id: editingMed.id, data: formData });
    else await createMedicament(formData);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Supprimer ce médicament ?')) await deleteMedicament(id);
  };

  if (isError) return (
    <div style={{ padding: '16px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', color: '#dc2626' }}>
      Erreur lors du chargement.
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Pill size={24} color="#3b82f6" /> Médicaments
          </h1>
          <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: '14px' }}>
            {data?.count ?? '…'} produits dans le catalogue
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => medicamentsApi.exportCsv()}
            style={{
              display: 'flex', alignItems: 'center', gap: '7px', padding: '9px 16px',
              border: '1.5px solid #e2e8f0', borderRadius: '10px', background: 'white',
              color: '#374151', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
            }}
          >
            <Download size={15} /> Exporter CSV
          </button>
          <button
            onClick={() => { setEditingMed(undefined); setIsFormOpen(true); }}
            style={{
              display: 'flex', alignItems: 'center', gap: '7px', padding: '9px 18px',
              borderRadius: '10px', background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
              color: 'white', border: 'none', fontSize: '13px', fontWeight: 700, cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(99,102,241,0.35)',
            }}
          >
            <Plus size={15} /> Ajouter
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex', gap: '12px', marginBottom: '20px',
        background: 'white', padding: '16px', borderRadius: '12px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
      }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Rechercher par nom ou DCI..."
            value={params.search}
            onChange={e => setParams(p => ({ ...p, search: e.target.value, page: 1 }))}
            style={{
              width: '100%', padding: '9px 12px 9px 36px', borderRadius: '8px',
              border: '1.5px solid #e2e8f0', fontSize: '13px', outline: 'none', boxSizing: 'border-box',
            }}
          />
        </div>
        <select
          value={params.categorie}
          onChange={e => setParams(p => ({ ...p, categorie: e.target.value, page: 1 }))}
          style={{
            padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #e2e8f0',
            fontSize: '13px', outline: 'none', background: 'white', color: '#374151',
          }}
        >
          <option value="">Toutes les catégories</option>
          {categories?.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
        </select>
      </div>

      {/* Table */}
      <div style={{ background: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                {['Médicament', 'Catégorie', 'Forme', 'Stock', 'Prix Vente', 'Statut', ''].map(h => (
                  <th key={h} style={{
                    padding: '12px 20px', textAlign: h === 'Stock' || h === 'Prix Vente' ? 'right' : h === 'Statut' ? 'center' : 'left',
                    fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [1, 2, 3, 4, 5].map(i => (
                  <tr key={i}>
                    <td colSpan={7} style={{ padding: '16px 20px' }}>
                      <div style={{ height: '20px', background: '#f1f5f9', borderRadius: '6px', animation: 'pulse 1.5s infinite' }} />
                    </td>
                  </tr>
                ))
              ) : data?.results.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '48px', textAlign: 'center', color: '#94a3b8', fontSize: '14px' }}>
                    Aucun médicament trouvé.
                  </td>
                </tr>
              ) : data?.results.map((med, idx) => (
                <tr
                  key={med.id}
                  style={{
                    borderBottom: '1px solid #f1f5f9',
                    background: idx % 2 === 0 ? 'white' : '#fafafa',
                    transition: 'background 0.1s',
                  }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#f0f9ff'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = idx % 2 === 0 ? 'white' : '#fafafa'}
                >
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '14px' }}>{med.nom}</div>
                    <div style={{ color: '#94a3b8', fontSize: '12px', marginTop: '2px' }}>{med.dci || 'N/A'} · {med.dosage}</div>
                  </td>
                  <td style={{ padding: '14px 20px', color: '#374151', fontSize: '13px' }}>
                    {med.categorie_nom || '—'}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <span style={{
                      fontSize: '12px', fontWeight: 600, color: '#6366f1',
                      background: '#eef2ff', padding: '3px 10px', borderRadius: '20px',
                    }}>
                      {med.forme}
                    </span>
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                      <span style={{
                        fontWeight: 700, fontSize: '14px',
                        color: med.est_en_alerte ? '#dc2626' : '#0f172a',
                        display: 'flex', alignItems: 'center', gap: '4px',
                      }}>
                        {med.est_en_alerte && <AlertTriangle size={13} />}
                        {med.stock_actuel}
                      </span>
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>min: {med.stock_minimum}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'right', fontWeight: 700, color: '#0f172a', fontSize: '14px' }}>
                    {med.prix_vente} DH
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                    {med.ordonnance_requise
                      ? badge('ORDONNANCE', '#7c3aed', '#ede9fe')
                      : badge('LIBRE', '#059669', '#d1fae5')}
                  </td>
                  <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                      <button
                        onClick={() => { setEditingMed(med); setIsFormOpen(true); }}
                        style={{ padding: '6px', borderRadius: '6px', border: 'none', background: '#eff6ff', color: '#3b82f6', cursor: 'pointer' }}
                        title="Modifier"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(med.id)}
                        style={{ padding: '6px', borderRadius: '6px', border: 'none', background: '#fef2f2', color: '#ef4444', cursor: 'pointer' }}
                        title="Supprimer"
                      >
                        <Trash2 size={14} />
                      </button>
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
            <span style={{ color: '#64748b', fontSize: '13px' }}>
              {data.count} médicament{data.count !== 1 ? 's' : ''}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                disabled={!data.previous}
                onClick={() => setParams(p => ({ ...p, page: p.page - 1 }))}
                style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', background: 'white', cursor: data.previous ? 'pointer' : 'not-allowed', opacity: data.previous ? 1 : 0.4, display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}
              >
                <ChevronLeft size={14} /> Préc.
              </button>
              <span style={{ fontSize: '13px', color: '#374151', fontWeight: 600, padding: '0 8px' }}>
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
        <MedicamentForm
          medicament={editingMed}
          onSubmit={handleFormSubmit}
          onClose={() => setIsFormOpen(false)}
          isLoading={isCreating || isUpdating}
        />
      )}
    </div>
  );
};

export default MedicamentsPage;
