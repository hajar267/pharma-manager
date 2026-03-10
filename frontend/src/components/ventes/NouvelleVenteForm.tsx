/**
 * NouvelleVenteForm — Modal de création d'une vente.
 *
 * Permet de rechercher des médicaments, de les ajouter à un panier,
 * d'ajuster les quantités et de valider la vente. Le modal ne se ferme
 * qu'en cas de succès ; en cas d'erreur API il reste ouvert pour correction.
 */
import React, { useState } from 'react';
import { Medicament } from '../../types';
import { useMedicaments } from '../../hooks/useMedicaments';
import { X, Trash2, AlertCircle, ShoppingCart, Search } from 'lucide-react';

interface NouvelleVenteFormProps {
  onSubmit: (data: { lignes: { medicament: number; quantite: number }[]; notes?: string }) => Promise<void>;
  onClose: () => void;
  isLoading: boolean;
}

interface LigneVenteForm {
  medicamentId: number;
  medicament: Medicament;
  quantite: number;
}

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

const NouvelleVenteForm: React.FC<NouvelleVenteFormProps> = ({ onSubmit, onClose, isLoading }) => {
  const [lignes, setLignes] = useState<LigneVenteForm[]>([]);
  const [notes, setNotes] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { data: searchResults } = useMedicaments({ search: searchTerm, page_size: 5 });

  const addLigne = (med: Medicament) => {
    // Prevent duplicates — show a quantity bump instead
    if (lignes.find(l => l.medicamentId === med.id)) return;
    setLignes(prev => [...prev, { medicamentId: med.id, medicament: med, quantite: 1 }]);
    setSearchTerm('');
  };

  const removeLigne = (id: number) => {
    setLignes(prev => prev.filter(l => l.medicamentId !== id));
  };

  const updateQuantite = (id: number, raw: string) => {
    const q = parseInt(raw, 10);
    if (isNaN(q)) return;
    setLignes(prev =>
      prev.map(l => l.medicamentId === id ? { ...l, quantite: Math.max(1, q) } : l),
    );
  };

  const hasStockError = lignes.some(l => l.quantite > l.medicament.stock_actuel);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lignes.length === 0 || hasStockError) return;
    setSubmitError(null);
    try {
      await onSubmit({
        lignes: lignes.map(l => ({ medicament: l.medicamentId, quantite: l.quantite })),
        notes,
      });
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erreur lors de la création de la vente.';
      setSubmitError(message);
    }
  };

  const total = lignes.reduce((acc, l) => {
    return acc + (parseFloat(l.medicament.prix_vente) * l.quantite);
  }, 0);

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
          <h2 style={{ fontSize: '17px', fontWeight: 800, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShoppingCart size={18} color="#10b981" /> Nouvelle vente
          </h2>
          <button
            onClick={onClose}
            style={{ padding: '6px', borderRadius: '8px', border: 'none', background: '#f1f5f9', cursor: 'pointer', color: '#64748b' }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Scrollable body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Search */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
              Rechercher un médicament
            </label>
            <div style={{ position: 'relative' }}>
              <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="Taper le nom ou la DCI..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ ...inputStyle, paddingLeft: '34px' }}
              />
              {searchTerm && searchResults && searchResults.results.length > 0 && (
                <div style={{
                  position: 'absolute', zIndex: 10, width: '100%', top: '100%', marginTop: '4px',
                  background: 'white', border: '1.5px solid #e2e8f0', borderRadius: '10px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.1)', overflow: 'hidden',
                }}>
                  {searchResults.results.map(med => (
                    <button
                      key={med.id}
                      type="button"
                      onClick={() => addLigne(med)}
                      disabled={med.stock_actuel <= 0}
                      style={{
                        width: '100%', textAlign: 'left', padding: '10px 14px',
                        background: 'none', border: 'none', cursor: med.stock_actuel <= 0 ? 'not-allowed' : 'pointer',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        opacity: med.stock_actuel <= 0 ? 0.45 : 1,
                        borderBottom: '1px solid #f8fafc',
                      }}
                      onMouseEnter={e => { if (med.stock_actuel > 0) (e.currentTarget as HTMLElement).style.background = '#f8fafc'; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'none'; }}
                    >
                      <div>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{med.nom}</span>
                        <span style={{ fontSize: '11px', color: '#94a3b8', marginLeft: '8px' }}>{med.dosage}</span>
                      </div>
                      <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>
                        {med.prix_vente} DH · Stock: {med.stock_actuel}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Basket */}
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>
              Panier ({lignes.length} article{lignes.length !== 1 ? 's' : ''})
            </div>
            {lignes.length === 0 ? (
              <div style={{
                textAlign: 'center', padding: '32px', border: '2px dashed #e2e8f0',
                borderRadius: '12px', color: '#94a3b8', fontSize: '13px',
              }}>
                Le panier est vide. Recherchez un médicament ci-dessus.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {lignes.map(l => {
                  const overStock = l.quantite > l.medicament.stock_actuel;
                  return (
                    <div
                      key={l.medicamentId}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px',
                        background: overStock ? '#fef2f2' : '#f8fafc', borderRadius: '10px',
                        border: `1.5px solid ${overStock ? '#fecaca' : '#e2e8f0'}`,
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {l.medicament.nom}
                        </div>
                        <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                          {l.medicament.prix_vente} DH / unité · Stock: {l.medicament.stock_actuel}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input
                          type="number"
                          min="1"
                          max={l.medicament.stock_actuel}
                          value={l.quantite}
                          onChange={e => updateQuantite(l.medicamentId, e.target.value)}
                          style={{ width: '60px', padding: '5px 8px', borderRadius: '6px', border: `1.5px solid ${overStock ? '#f87171' : '#e2e8f0'}`, fontSize: '13px', outline: 'none', textAlign: 'center' }}
                        />
                        {overStock && (
                          <AlertCircle size={15} color="#ef4444" aria-label="Stock insuffisant" />
                        )}
                      </div>
                      <div style={{ width: '72px', textAlign: 'right', fontWeight: 700, fontSize: '13px', color: '#0f172a' }}>
                        {(parseFloat(l.medicament.prix_vente) * l.quantite).toFixed(2)} DH
                      </div>
                      <button
                        type="button"
                        onClick={() => removeLigne(l.medicamentId)}
                        style={{ padding: '6px', borderRadius: '6px', border: 'none', background: '#fef2f2', color: '#ef4444', cursor: 'pointer' }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
              Notes (optionnel)
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Informations complémentaires..."
              style={{ ...inputStyle, resize: 'none' }}
            />
          </div>

          {/* Inline error */}
          {submitError && (
            <div style={{ padding: '12px 16px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#dc2626', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={15} /> {submitError}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '16px 24px', borderTop: '1px solid #e2e8f0', background: '#f8fafc',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0,
        }}>
          <div style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a' }}>
            Total :{' '}
            <span style={{ color: '#10b981' }}>{total.toFixed(2)} DH</span>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={onClose}
              style={{ padding: '9px 18px', borderRadius: '8px', border: '1.5px solid #e2e8f0', background: 'white', fontSize: '13px', fontWeight: 600, cursor: 'pointer', color: '#374151' }}
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading || lignes.length === 0 || hasStockError}
              style={{
                padding: '9px 20px', borderRadius: '8px', border: 'none', fontSize: '13px', fontWeight: 700,
                background: (isLoading || lignes.length === 0 || hasStockError) ? '#94a3b8' : 'linear-gradient(135deg, #10b981, #059669)',
                color: 'white', cursor: (isLoading || lignes.length === 0 || hasStockError) ? 'not-allowed' : 'pointer',
              }}
            >
              {isLoading ? 'Traitement...' : 'Valider la vente'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NouvelleVenteForm;
