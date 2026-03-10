import React, { useState } from 'react';
import { useMedicaments, useCategories } from '../hooks/useMedicaments';
import { Search, Plus, Filter, Download, Edit2, Trash2, AlertTriangle } from 'lucide-react';
import { medicamentsApi } from '../api/medicamentsApi';
import MedicamentForm from '../components/medicaments/MedicamentForm';
import { Medicament } from '../types';

const MedicamentsPage: React.FC = () => {
  const [params, setParams] = useState({
    page: 1,
    search: '',
    categorie: '',
    ordering: '-date_creation'
  });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<Medicament | undefined>();

  const { 
    data, isLoading, isError, 
    deleteMedicament, createMedicament, updateMedicament,
    isCreating, isUpdating
  } = useMedicaments(params);
  
  const { data: categories } = useCategories();

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setParams(prev => ({ ...prev, search: e.target.value, page: 1 }));
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setParams(prev => ({ ...prev, categorie: e.target.value, page: 1 }));
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce médicament ?')) {
      await deleteMedicament(id);
    }
  };

  const handleFormSubmit = async (formData: Partial<Medicament>) => {
    if (editingMed) {
      await updateMedicament({ id: editingMed.id, data: formData });
    } else {
      await createMedicament(formData);
    }
  };

  const openAddForm = () => {
    setEditingMed(undefined);
    setIsFormOpen(true);
  };

  const openEditForm = (med: Medicament) => {
    setEditingMed(med);
    setIsFormOpen(true);
  };

  if (isError) return <div className="text-red-500">Erreur lors du chargement des médicaments.</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Gestion des Médicaments</h1>
        <div className="flex gap-2">
          <button 
            onClick={() => medicamentsApi.exportCsv()}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-md hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
          >
            <Download className="w-4 h-4" /> Exporter CSV
          </button>
          <button 
            onClick={openAddForm}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" /> Ajouter
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 bg-white dark:bg-slate-900 p-4 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input 
            type="text" 
            placeholder="Rechercher par nom ou DCI..." 
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:border-slate-700"
            value={params.search}
            onChange={handleSearch}
          />
        </div>
        <div className="flex gap-2">
          <select 
            className="px-4 py-2 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:border-slate-700"
            value={params.categorie}
            onChange={handleCategoryChange}
          >
            <option value="">Toutes les catégories</option>
            {categories?.map(c => (
              <option key={c.id} value={c.id}>{c.nom}</option>
            ))}
          </select>
          <button className="p-2 border border-slate-200 rounded-md hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900">
            <Filter className="w-4 h-4 text-slate-500" />
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 uppercase text-xs font-medium">
              <tr>
                <th className="px-6 py-3">Médicament</th>
                <th className="px-6 py-3">Catégorie</th>
                <th className="px-6 py-3 text-right">Stock</th>
                <th className="px-6 py-3 text-right">Prix Vente</th>
                <th className="px-6 py-3 text-center">Statut</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {isLoading ? (
                [1, 2, 3, 4, 5].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={6} className="px-6 py-4 h-12 bg-slate-50/50 dark:bg-slate-900/50"></td>
                  </tr>
                ))
              ) : data?.results.map((med) => (
                <tr key={med.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-6 py-4">
                    <div className="font-medium">{med.nom}</div>
                    <div className="text-xs text-slate-500">{med.dci || 'N/A'} - {med.dosage}</div>
                  </td>
                  <td className="px-6 py-4">{med.categorie_detail?.nom}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex flex-col items-end">
                      <span className={med.est_en_alerte ? 'text-amber-600 font-bold flex items-center gap-1' : ''}>
                        {med.est_en_alerte && <AlertTriangle className="w-3 h-3" />}
                        {med.stock_actuel}
                      </span>
                      <span className="text-[10px] text-slate-400">Min: {med.stock_minimum}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right font-medium">{med.prix_vente} €</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${med.ordonnance_requise ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'}`}>
                      {med.ordonnance_requise ? 'ORDONNANCE' : 'LIBRE'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => openEditForm(med)} className="p-1 hover:text-blue-600"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(med.id)} className="p-1 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {data && data.total_pages > 1 && (
          <div className="px-6 py-4 flex justify-between items-center border-t border-slate-200 dark:border-slate-800">
            <span className="text-slate-500">Total: {data.count} médicaments</span>
            <div className="flex gap-2">
              <button 
                disabled={!data.previous}
                onClick={() => setParams(p => ({ ...p, page: p.page - 1 }))}
                className="px-3 py-1 border border-slate-200 rounded disabled:opacity-50"
              >
                Précédent
              </button>
              <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded">{data.current_page} / {data.total_pages}</span>
              <button 
                disabled={!data.next}
                onClick={() => setParams(p => ({ ...p, page: p.page + 1 }))}
                className="px-3 py-1 border border-slate-200 rounded disabled:opacity-50"
              >
                Suivant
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
