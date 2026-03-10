import React, { useState } from 'react';
import { useVentes } from '../hooks/useVentes';
import { ShoppingCart, Search, FileText, ChevronRight, Ban } from 'lucide-react';
import { format } from 'date-fns';

const VentesPage: React.FC = () => {
  const [params, setParams] = useState({ page: 1 });
  const { data, isLoading, isError, cancelVente } = useVentes(params);

  const handleCancel = async (id: number) => {
    if (window.confirm('Voulez-vous vraiment annuler cette vente ? Le stock sera restauré.')) {
      await cancelVente(id);
    }
  };

  if (isError) return <div className="text-red-500">Erreur lors du chargement des ventes.</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Historique des Ventes</h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
          <ShoppingCart className="w-4 h-4" /> Nouvelle Vente
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 uppercase text-xs font-medium">
              <tr>
                <th className="px-6 py-3">Référence</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3 text-right">Articles</th>
                <th className="px-6 py-3 text-right">Total</th>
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
              ) : data?.results.map((vente) => (
                <tr key={vente.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-6 py-4 font-mono font-medium">{vente.reference}</td>
                  <td className="px-6 py-4">{format(new Date(vente.date_vente), 'dd/MM/yyyy HH:mm')}</td>
                  <td className="px-6 py-4 text-right">{vente.lignes.length}</td>
                  <td className="px-6 py-4 text-right font-bold">{vente.total_ttc} €</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                      vente.statut === 'COMPLETEE' ? 'bg-green-100 text-green-700' : 
                      vente.statut === 'ANNULEE' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {vente.statut}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button className="p-1 hover:text-blue-600" title="Voir détails"><FileText className="w-4 h-4" /></button>
                      {vente.statut === 'COMPLETEE' && (
                        <button 
                          onClick={() => handleCancel(vente.id)} 
                          className="p-1 hover:text-red-600" 
                          title="Annuler la vente"
                        >
                          <Ban className="w-4 h-4" />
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
          <div className="px-6 py-4 flex justify-between items-center border-t border-slate-200 dark:border-slate-800">
            <span className="text-slate-500">Total: {data.count} ventes</span>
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
    </div>
  );
};

export default VentesPage;
