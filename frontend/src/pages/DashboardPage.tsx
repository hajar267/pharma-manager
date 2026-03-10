import React from 'react';
import { useDashboard } from '../hooks/useDashboard';
import { Package, AlertTriangle, ShoppingCart, TrendingUp } from 'lucide-react';

const DashboardPage: React.FC = () => {
  const { data: stats, isLoading, isError } = useDashboard();

  if (isLoading) {
    return <div className="animate-pulse space-y-4">
      <div className="h-8 bg-slate-200 w-1/4 rounded"></div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-slate-200 rounded"></div>)}
      </div>
    </div>;
  }

  if (isError) {
    return <div className="text-red-500">Erreur lors du chargement des statistiques.</div>;
  }

  const statCards = [
    {
      title: 'Médicaments',
      value: stats?.total_medicaments || 0,
      icon: <Package className="w-6 h-6 text-blue-500" />,
      description: 'Total en catalogue'
    },
    {
      title: 'Alertes Stock',
      value: stats?.alertes_stock || 0,
      icon: <AlertTriangle className="w-6 h-6 text-amber-500" />,
      description: 'Stock critique',
      alert: (stats?.alertes_stock || 0) > 0
    },
    {
      title: 'Ventes du jour',
      value: stats?.ventes_aujourdhui || 0,
      icon: <ShoppingCart className="w-6 h-6 text-green-500" />,
      description: 'Commandes traitées'
    },
    {
      title: 'Chiffre d\'affaire',
      value: `${stats?.chiffre_affaire_aujourdhui || '0.00'} €`,
      icon: <TrendingUp className="w-6 h-6 text-purple-500" />,
      description: 'Total aujourd\'hui'
    }
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Tableau de bord</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, idx) => (
          <div 
            key={idx} 
            className={`p-6 bg-white dark:bg-slate-900 rounded-lg shadow-sm border ${card.alert ? 'border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/20' : 'border-slate-200 dark:border-slate-800'}`}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{card.title}</p>
                <h3 className="text-2xl font-bold mt-1">{card.value}</h3>
              </div>
              <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
                {card.icon}
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-4">{card.description}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="p-6 bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800">
          <h3 className="font-bold mb-4">Ventes récentes</h3>
          <p className="text-sm text-slate-500 italic">Graphique ou liste simplifiée à venir...</p>
        </div>
        <div className="p-6 bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800">
          <h3 className="font-bold mb-4">Top médicaments</h3>
          <p className="text-sm text-slate-500 italic">Analyse des ventes à venir...</p>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
