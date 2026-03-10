import React, { useState, useEffect } from 'react';
import { Medicament, FormeChoice } from '../../types';
import { useCategories } from '../../hooks/useMedicaments';
import { X } from 'lucide-react';

interface MedicamentFormProps {
  medicament?: Medicament;
  onSubmit: (data: Partial<Medicament>) => Promise<void>;
  onClose: () => void;
  isLoading: boolean;
}

const FORME_CHOICES: { value: FormeChoice; label: string }[] = [
  { value: 'comprime', label: 'Comprimé' },
  { value: 'sirop', label: 'Sirop' },
  { value: 'injection', label: 'Injection' },
  { value: 'pommade', label: 'Pommade' },
  { value: 'gelule', label: 'Gélule' },
  { value: 'suppositoire', label: 'Suppositoire' },
  { value: 'autre', label: 'Autre' },
];

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: '8px',
  border: '1.5px solid #e2e8f0',
  fontSize: '13px',
  outline: 'none',
  boxSizing: 'border-box',
  fontFamily: 'inherit',
  background: 'white',
  color: '#0f172a',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '12px',
  fontWeight: 600,
  color: '#374151',
  marginBottom: '5px',
};

const MedicamentForm: React.FC<MedicamentFormProps> = ({ medicament, onSubmit, onClose, isLoading }) => {
  const { data: categories } = useCategories();
  const [formData, setFormData] = useState<Partial<Medicament>>({
    nom: '',
    dci: '',
    categorie: '' as any,
    forme: 'comprime',
    dosage: '',
    prix_achat: '0.00',
    prix_vente: '0.00',
    stock_actuel: 0,
    stock_minimum: 10,
    date_expiration: '',
    ordonnance_requise: false,
  } as any);

  useEffect(() => {
    if (medicament) {
      setFormData({
        ...medicament,
        categorie: typeof medicament.categorie === 'object' ? medicament.categorie.id : medicament.categorie,
      });
    }
  }, [medicament]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onSubmit(formData);
      onClose();
    } catch {
      // onSubmit handles error display; keep modal open so user can retry
    }
  };

  const field = (label: string, input: React.ReactNode) => (
    <div>
      <label style={labelStyle}>{label}</label>
      {input}
    </div>
  );

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '20px',
    }}>
      <div style={{
        background: 'white', borderRadius: '20px', width: '100%', maxWidth: '680px',
        maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column',
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px', borderBottom: '1px solid #f1f5f9',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0,
        }}>
          <h2 style={{ fontSize: '17px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            {medicament ? 'Modifier le médicament' : 'Ajouter un médicament'}
          </h2>
          <button
            onClick={onClose}
            style={{ padding: '6px', borderRadius: '8px', border: 'none', background: '#f1f5f9', cursor: 'pointer', color: '#64748b' }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} style={{ padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {field('Nom commercial *',
              <input name="nom" required value={formData.nom || ''} onChange={handleChange} placeholder="ex: Amoxicilline" style={inputStyle} />
            )}
            {field('DCI',
              <input name="dci" value={formData.dci || ''} onChange={handleChange} placeholder="ex: Amoxicilline trihydrate" style={inputStyle} />
            )}
            {field('Catégorie *',
              <select name="categorie" required value={String(formData.categorie ?? '')} onChange={handleChange} style={inputStyle}>
                <option value="">Sélectionner une catégorie</option>
                {categories?.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
              </select>
            )}
            {field('Forme *',
              <select name="forme" required value={formData.forme || 'comprime'} onChange={handleChange} style={inputStyle}>
                {FORME_CHOICES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            )}
            {field('Dosage *',
              <input name="dosage" required value={formData.dosage || ''} onChange={handleChange} placeholder="ex: 500mg" style={inputStyle} />
            )}
            {field("Date d'expiration *",
              <input name="date_expiration" type="date" required value={formData.date_expiration || ''} onChange={handleChange} style={inputStyle} />
            )}
            {field("Prix d'achat (€)",
              <input name="prix_achat" type="number" step="0.01" min="0" value={formData.prix_achat || ''} onChange={handleChange} style={inputStyle} />
            )}
            {field('Prix de vente (€)',
              <input name="prix_vente" type="number" step="0.01" min="0" value={formData.prix_vente || ''} onChange={handleChange} style={inputStyle} />
            )}
            {field('Stock actuel',
              <input name="stock_actuel" type="number" min="0" value={formData.stock_actuel ?? 0} onChange={handleChange} style={inputStyle} />
            )}
            {field('Stock minimum (seuil alerte)',
              <input name="stock_minimum" type="number" min="0" value={formData.stock_minimum ?? 10} onChange={handleChange} style={inputStyle} />
            )}
          </div>

          {/* Ordonnance checkbox */}
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', userSelect: 'none' }}>
            <input
              name="ordonnance_requise"
              type="checkbox"
              checked={!!formData.ordonnance_requise}
              onChange={handleChange}
              style={{ width: '16px', height: '16px', accentColor: '#6366f1', cursor: 'pointer' }}
            />
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#374151' }}>Ordonnance requise</span>
          </label>

          {/* Footer buttons */}
          <div style={{
            display: 'flex', justifyContent: 'flex-end', gap: '10px',
            paddingTop: '16px', borderTop: '1px solid #f1f5f9',
          }}>
            <button
              type="button"
              onClick={onClose}
              style={{ padding: '9px 18px', borderRadius: '8px', border: '1.5px solid #e2e8f0', background: 'white', fontSize: '13px', fontWeight: 600, cursor: 'pointer', color: '#374151' }}
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isLoading}
              style={{
                padding: '9px 20px', borderRadius: '8px',
                background: isLoading ? '#94a3b8' : 'linear-gradient(135deg, #3b82f6, #6366f1)',
                color: 'white', border: 'none', fontSize: '13px', fontWeight: 700,
                cursor: isLoading ? 'not-allowed' : 'pointer',
              }}
            >
              {isLoading ? 'Enregistrement...' : (medicament ? 'Enregistrer' : 'Créer')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MedicamentForm;
