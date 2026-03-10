import React, { useState } from 'react';
import { Medicament } from '../../types';
import { useMedicaments } from '../../hooks/useMedicaments';
import { X, Plus, Trash2, AlertCircle } from 'lucide-react';

interface NouvelleVenteFormProps {
  onSubmit: (data: { lignes: { medicament: number, quantite: number }[], notes?: string }) => Promise<void>;
  onClose: () => void;
  isLoading: boolean;
}

interface LigneVenteForm {
  medicamentId: number;
  medicament?: Medicament;
  quantite: number;
}

const NouvelleVenteForm: React.FC<NouvelleVenteFormProps> = ({ onSubmit, onClose, isLoading }) => {
  const [lignes, setLignes] = useState<LigneVenteForm[]>([]);
  const [notes, setNotes] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const { data: searchResults } = useMedicaments({ search: searchTerm, page_size: 5 });

  const addLigne = (med: Medicament) => {
    if (lignes.find(l => l.medicamentId === med.id)) return;
    setLignes([...lignes, { medicamentId: med.id, medicament: med, quantite: 1 }]);
    setSearchTerm('');
  };

  const removeLigne = (id: number) => {
    setLignes(lignes.filter(l => l.medicamentId !== id));
  };

  const updateQuantite = (id: number, q: number) => {
    setLignes(lignes.map(l => l.medicamentId === id ? { ...l, quantite: Math.max(1, q) } : l));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lignes.length === 0) return;
    
    await onSubmit({
      lignes: lignes.map(l => ({ medicament: l.medicamentId, quantite: l.quantite })),
      notes
    });
    onClose();
  };

  const total = lignes.reduce((acc, l) => {
    const prix = parseFloat(l.medicament?.prix_vente || '0');
    return acc + (prix * l.quantite);
  }, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white dark:bg-slate-900 rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-6 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-xl font-bold font-mono">NOUVELLE VENTE</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">Rechercher des produits</label>
            <div className="relative">
              <input 
                type="text" 
                placeholder="Scanner ou taper le nom..."
                className="w-full px-4 py-2 border rounded-md dark:bg-slate-800 dark:border-slate-700"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && searchResults && searchResults.results.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-800 border rounded-md shadow-lg max-h-48 overflow-y-auto">
                  {searchResults.results.map(med => (
                    <button
                      key={med.id}
                      onClick={() => addLigne(med)}
                      disabled={med.stock_actuel <= 0}
                      className="w-full text-left px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-700 flex justify-between items-center disabled:opacity-50"
                    >
                      <div>
                        <span className="font-medium">{med.nom}</span>
                        <span className="text-xs text-slate-500 ml-2">({med.dosage})</span>
                      </div>
                      <div className="text-sm font-mono">
                        {med.prix_vente} € | Stock: {med.stock_actuel}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Panier</h3>
            {lignes.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed rounded-lg text-slate-400">
                Le panier est vide.
              </div>
            ) : (
              <div className="space-y-2">
                {lignes.map(l => (
                  <div key={l.medicamentId} className="flex items-center gap-4 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium">{l.medicament?.nom}</div>
                      <div className="text-xs text-slate-500">{l.medicament?.prix_vente} € / unité</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <input 
                        type="number" 
                        min="1"
                        max={l.medicament?.stock_actuel}
                        value={l.quantite}
                        onChange={(e) => updateQuantite(l.medicamentId, parseInt(e.target.value))}
                        className="w-16 px-2 py-1 border rounded dark:bg-slate-800"
                      />
                      {l.quantite > (l.medicament?.stock_actuel || 0) && (
                        <span title="Stock insuffisant"><AlertCircle className="w-4 h-4 text-red-500" /></span>
                      )}
                    </div>
                    <div className="w-24 text-right font-mono font-bold">
                      {(parseFloat(l.medicament?.prix_vente || '0') * l.quantite).toFixed(2)} €
                    </div>
                    <button onClick={() => removeLigne(l.medicamentId)} className="text-slate-400 hover:text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2 pt-4">
            <label className="text-sm font-medium">Notes (optionnel)</label>
            <textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 border rounded-md dark:bg-slate-800 dark:border-slate-700 h-20"
              placeholder="Informations complémentaires..."
            />
          </div>
        </div>

        <div className="p-6 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
          <div className="text-2xl font-black font-mono">
            TOTAL: <span className="text-green-600">{total.toFixed(2)} €</span>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-md hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
            >
              Annuler
            </button>
            <button 
              onClick={handleSubmit}
              disabled={isLoading || lignes.length === 0 || lignes.some(l => l.quantite > (l.medicament?.stock_actuel || 0))}
              className="px-6 py-2 bg-green-600 text-white font-bold rounded-md hover:bg-green-700 disabled:opacity-50"
            >
              {isLoading ? 'TRAITEMENT...' : 'VALIDER LA VENTE'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NouvelleVenteForm;
