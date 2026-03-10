import React, { useState } from 'react';
import { useCategories } from '../hooks/useCategories';
import { Plus, Edit2, Trash2, Tag, X } from 'lucide-react';
import { Categorie } from '../types';

const CategoriesPage: React.FC = () => {
  const { data: categories, isLoading, isError, createCategorie, updateCategorie, deleteCategorie } = useCategories();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategorie, setEditingCategorie] = useState<Categorie | null>(null);
  const [formData, setFormData] = useState({ nom: '', description: '' });

  const handleOpenModal = (cat?: Categorie) => {
    if (cat) {
      setEditingCategorie(cat);
      setFormData({ nom: cat.nom, description: cat.description || '' });
    } else {
      setEditingCategorie(null);
      setFormData({ nom: '', description: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategorie) await updateCategorie({ id: editingCategorie.id, data: formData });
      else await createCategorie(formData);
      setIsModalOpen(false);
    } catch {
      alert('Erreur lors de l\'enregistrement');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Supprimer cette catégorie ?')) {
      try {
        await deleteCategorie(id);
      } catch {
        alert('Impossible de supprimer — des médicaments utilisent cette catégorie.');
      }
    }
  };

  if (isError) return (
    <div style={{ padding: '16px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', color: '#dc2626' }}>
      Erreur lors du chargement.
    </div>
  );

  const colors = [
    { bg: '#eff6ff', icon: '#3b82f6' },
    { bg: '#ecfdf5', icon: '#10b981' },
    { bg: '#fdf4ff', icon: '#a855f7' },
    { bg: '#fff7ed', icon: '#f97316' },
    { bg: '#fefce8', icon: '#eab308' },
    { bg: '#fef2f2', icon: '#ef4444' },
  ];

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Tag size={24} color="#6366f1" /> Catégories
          </h1>
          <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: '14px' }}>
            {categories?.length ?? '…'} catégorie{(categories?.length ?? 0) !== 1 ? 's' : ''} au total
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          style={{
            display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 18px',
            borderRadius: '10px', background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
            color: 'white', border: 'none', fontSize: '13px', fontWeight: 700, cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(99,102,241,0.35)',
          }}
        >
          <Plus size={15} /> Ajouter
        </button>
      </div>

      {/* Cards grid */}
      {isLoading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} style={{ height: '140px', background: '#e2e8f0', borderRadius: '16px' }} />
          ))}
        </div>
      ) : categories?.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '64px', border: '2px dashed #e2e8f0',
          borderRadius: '16px', color: '#94a3b8', fontSize: '14px',
        }}>
          Aucune catégorie. Créez-en une pour commencer.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
          {categories?.map((cat, idx) => {
            const c = colors[idx % colors.length];
            return (
              <div
                key={cat.id}
                style={{
                  background: 'white', borderRadius: '16px', padding: '20px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)',
                  display: 'flex', flexDirection: 'column', gap: '14px',
                  transition: 'transform 0.15s, box-shadow 0.15s',
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)'; }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{
                    width: '42px', height: '42px', borderRadius: '12px', background: c.bg,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Tag size={20} color={c.icon} />
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      onClick={() => handleOpenModal(cat)}
                      style={{ padding: '6px', borderRadius: '6px', border: 'none', background: '#eff6ff', color: '#3b82f6', cursor: 'pointer' }}
                      title="Modifier"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id)}
                      style={{ padding: '6px', borderRadius: '6px', border: 'none', background: '#fef2f2', color: '#ef4444', cursor: 'pointer' }}
                      title="Supprimer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a' }}>{cat.nom}</div>
                  <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px', lineHeight: 1.5 }}>
                    {cat.description || <span style={{ fontStyle: 'italic', color: '#94a3b8' }}>Aucune description</span>}
                  </div>
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8', borderTop: '1px solid #f1f5f9', paddingTop: '10px' }}>
                  Créée le {new Date(cat.date_creation).toLocaleDateString('fr-FR')}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '20px',
        }}>
          <div style={{ background: 'white', borderRadius: '20px', width: '100%', maxWidth: '440px', overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '17px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                {editingCategorie ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                style={{ padding: '6px', borderRadius: '8px', border: 'none', background: '#f1f5f9', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
                  Nom *
                </label>
                <input
                  type="text"
                  required
                  value={formData.nom}
                  onChange={e => setFormData({ ...formData, nom: e.target.value })}
                  placeholder="Ex: Antibiotiques"
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: '8px',
                    border: '1.5px solid #e2e8f0', fontSize: '14px', outline: 'none', boxSizing: 'border-box',
                  }}
                  onFocus={e => e.target.style.borderColor = '#6366f1'}
                  onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Description optionnelle..."
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: '8px',
                    border: '1.5px solid #e2e8f0', fontSize: '14px', outline: 'none',
                    resize: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
                  }}
                  onFocus={e => e.target.style.borderColor = '#6366f1'}
                  onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '4px' }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  style={{ padding: '9px 18px', borderRadius: '8px', border: '1.5px solid #e2e8f0', background: 'white', fontSize: '13px', fontWeight: 600, cursor: 'pointer', color: '#374151' }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  style={{ padding: '9px 18px', borderRadius: '8px', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: 'white', border: 'none', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
                >
                  {editingCategorie ? 'Enregistrer' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoriesPage;
