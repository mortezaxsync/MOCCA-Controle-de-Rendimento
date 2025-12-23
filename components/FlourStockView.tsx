import React from 'react';
import { useData } from '../contexts/DataContext';
import { BigBagIcon } from './BigBagIcon';

interface FlourStockViewProps {
  onBack: () => void;
}

const BAG_WEIGHT = 1200;

export const FlourStockView: React.FC<FlourStockViewProps> = ({ onBack }) => {
  const { stock, loadingStock } = useData();

  const calculateWeight = (bags: number) => bags * BAG_WEIGHT;
  const formatWeight = (weight: number) => weight.toLocaleString('pt-BR');

  const formatLastUpdate = (timestamp: any) => {
    if (!timestamp || !timestamp.toDate) return null;
    try {
        const date = timestamp.toDate();
        const timeStr = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        const dateStr = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
        return `${timeStr} - ${dateStr}`;
    } catch (e) {
        return null;
    }
  };

  const lastUpdateText = formatLastUpdate(stock.updatedAt);

  const totalWeight = 
    calculateWeight(stock.common) + 
    calculateWeight(stock.special) + 
    calculateWeight(stock.whole) + 
    calculateWeight(stock.glue);

  // Clean Stock Card - Colored background based on flour type
  const StockCard = ({ 
    label, 
    bags, 
    colorClass, 
    iconColor,
    bgClass
  }: { label: string, bags: number, colorClass: string, iconColor: string, bgClass: string }) => (
    <div className={`p-5 rounded-2xl shadow-sm border border-slate-200 ${bgClass} flex items-center justify-between transition-transform active:scale-[0.99]`}>
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-xl bg-white/60 border border-white/50 backdrop-blur-sm">
           <BigBagIcon className="w-8 h-8" color={iconColor} />
        </div>
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider mb-1 text-slate-600">{label}</h3>
          <div className="flex items-baseline gap-1">
             <span className={`text-2xl font-black ${colorClass}`}>{bags}</span>
             <span className="text-[10px] font-bold text-slate-500 uppercase">Begs</span>
          </div>
        </div>
      </div>
      <div className="text-right">
         <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-0.5">Peso Aprox.</p>
         <p className="text-lg font-bold text-slate-800 flex items-baseline justify-end gap-1">
            {formatWeight(calculateWeight(bags))}
            <span className="text-xs text-slate-500 font-medium">kg</span>
         </p>
      </div>
    </div>
  );

  return (
    <div className="w-full px-4 pb-8 animate-fadeIn font-inter">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center">
          <button 
            onClick={onBack}
            className="p-3 mr-4 text-slate-500 hover:text-slate-800 transition-colors bg-white rounded-xl border border-slate-200 shadow-sm active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Farinha</h2>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Estoque Atual</p>
          </div>
        </div>
        
        {!loadingStock && (
            <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">ONLINE</span>
            </div>
        )}
      </div>

      {loadingStock ? (
        <div className="flex flex-col items-center py-20 text-slate-400">
           <div className="w-8 h-8 border-4 border-slate-200 border-t-[#3b4e8d] rounded-full animate-spin mb-4"></div>
           <span className="text-xs font-bold uppercase tracking-widest">Sincronizando...</span>
        </div>
      ) : (
        <div className="space-y-4">
          
          {lastUpdateText && (
            <div className="mb-6 bg-slate-100/50 border border-slate-200 rounded-xl p-3 flex flex-col items-center justify-center text-center">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Última Atualização</span>
                <p className="text-slate-600 font-bold text-sm">
                    {lastUpdateText}
                </p>
            </div>
          )}

          <StockCard 
             label="Especial Tipo 1" 
             bags={stock.special} 
             colorClass="text-blue-700" 
             iconColor="#2563EB" 
             bgClass="bg-blue-50"
          />
          <StockCard 
             label="Comum Tipo 2" 
             bags={stock.common} 
             colorClass="text-emerald-700" 
             iconColor="#10B981" 
             bgClass="bg-emerald-50"
          />
          <StockCard 
             label="Inteira Tipo 3" 
             bags={stock.whole} 
             colorClass="text-red-700" 
             iconColor="#DC2626" 
             bgClass="bg-red-50"
          />
          <StockCard 
             label="Cola" 
             bags={stock.glue} 
             colorClass="text-slate-800" 
             iconColor="#171717" 
             bgClass="bg-slate-100"
          />

          <div className="mt-8 bg-slate-800 rounded-2xl p-6 text-center shadow-lg relative overflow-hidden">
             <div className="flex flex-col items-center justify-center relative z-10">
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Total em Farinha</span>
                <span className="text-3xl font-black text-white tracking-tight flex items-baseline gap-2">
                   {formatWeight(totalWeight)} <span className="text-base font-normal text-slate-500">kg</span>
                </span>
             </div>
          </div>

        </div>
      )}
    </div>
  );
};