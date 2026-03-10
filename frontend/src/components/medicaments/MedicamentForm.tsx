import React, { useState, useEffect } from 'react';
import { Medicament, Categorie, FormeChoice } from '../../types';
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
  { value: 'suppository', label: 'Suppositoire' },
  { value: 'autre', label: 'Autre' },
];

const MedicamentForm: React.FC<MedicamentFormProps> = ({ medicament, onSubmit, onClose, isLoading }) => {
  const { data: categories } = useCategories();
  const [formData, setFormData] = useState<Partial<Medicament>>({
    nom: '',
    dci: '',
    categorie: '',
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
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white dark:bg-slate-900 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-xl font-bold">{medicament ? 'Modifier le médicament' : 'Ajouter un médicament'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Nom commercial *</label>
              <input 
                name="nom" required value={formData.nom} onChange={handleChange}
                className="w-full px-3 py-2 border rounded-md dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">DCI (Dénomination Commune)</label>
              <input 
                name="dci" value={formData.dci} onChange={handleChange}
                className="w-full px-3 py-2 border rounded-md dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Catégorie *</label>
              <select 
                name="categorie" required value={formData.categorie} onChange={handleChange}
                className="w-full px-3 py-2 border rounded-md dark:bg-slate-800 dark:border-slate-700"
              >
                <option value="">Sélectionner une catégorie</option>
                {categories?.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Forme *</label>
              <select 
                name="forme" required value={formData.forme} onChange={handleChange}
                className="w-full px-3 py-2 border rounded-md dark:bg-slate-800 dark:border-slate-700"
              >
                {FORME_CHOICES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Dosage *</label>
              <input 
                name="dosage" required value={formData.dosage} onChange={handleChange} placeholder="ex: 500mg"
                className="w-full px-3 py-2 border rounded-md dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Date d'expiration *</label>
              <input 
                name="date_expiration" type="date" required value={formData.date_expiration} onChange={handleChange}
                className="w-full px-3 py-2 border rounded-md dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Prix d'achat (€)</label>
              <input 
                name="prix_achat" type="number" step="0.01" value={formData.prix_achat} onChange={handleChange}
                className="w-full px-3 py-2 border rounded-md dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Prix de vente (€)</label>
              <input 
                name="prix_vente" type="number" step="0.01" value={formData.prix_vente} onChange={handleChange}
                className="w-full px-3 py-2 border rounded-md dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Stock actuel</label>
              <input 
                name="stock_actuel" type="number" value={formData.stock_actuel} onChange={handleChange}
                className="w-full px-3 py-2 border rounded-md dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Stock minimum (Alerte)</label>
              <input 
                name="stock_minimum" type="number" value={formData.stock_minimum} onChange={handleChange}
                className="w-full px-3 py-2 border rounded-md dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 py-2">
            <input 
              name="ordonnance_requise" type="checkbox" checked={formData.ordonnance_requise} onChange={handleChange}
              className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
              id="ordonnance"
            />
            <label htmlFor="ordonnance" className="text-sm font-medium">Ordonnance requise</label>
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-slate-200 dark:border-slate-800">
            <button 
              type="button" onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-md hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
            >
              Annuler
            </button>
            <button 
              type="submit" disabled={isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MedicamentForm;
