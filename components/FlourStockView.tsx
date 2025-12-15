import React, { useEffect, useState } from 'react';
import { getStock, StockData } from '../firebase';
import { BigBagIcon } from './BigBagIcon';

interface FlourStockViewProps {
  onBack: () => void;
}

const BAG_WEIGHT = 1200; // 1 Big Bag = 1200 kg

export const FlourStockView: React.FC<FlourStockViewProps> = ({ onBack }) => {
  const [loading, setLoading] = useState(true);
  const [stock, setStock] = useState<StockData>({ common: 0, special: 0, whole: 0, glue: 0 });

  useEffect(() => {
    loadStock();
  }, []);

  const loadStock = async () => {
    setLoading(true);
    const data = await getStock();
    if (data) {
      setStock(data);
    }
    setLoading(false);
  };

  const calculateWeight = (bags: number) => bags * BAG_WEIGHT;
  const formatWeight = (weight: number) => weight.toLocaleString('pt-BR');

  // Formatação de Data e Hora simplificada
  const formatLastUpdate = (timestamp: any) => {
    if (!timestamp || !timestamp.toDate) return null;
    try {
        const date = timestamp.toDate();
        const timeStr = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        const dateStr = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
        // Formato simplificado: Apenas Hora e Data (ex: 14:37 - 15/12/2025)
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

  // Componente de Card Individual
  const StockCard = ({ 
    label, 
    bags, 
    colorClass, 
    bgClass, 
    iconColor 
  }: { label: string, bags: number, colorClass: string, bgClass: string, iconColor: string }) => (
    <div className={`p-5 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between ${bgClass} transition-transform active:scale-[0.99]`}>
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-2xl bg-white shadow-sm ${colorClass}`}>
           <BigBagIcon className="w-8 h-8" color={iconColor} />
        </div>
        <div>
          <h3 className={`text-xs font-bold uppercase tracking-wider mb-1 ${colorClass.replace('text-', 'text-opacity-80 ')}`}>{label}</h3>
          <div className="flex items-baseline gap-1">
             <span className={`text-2xl font-black ${colorClass}`}>{bags}</span>
             <span className="text-[10px] font-bold text-slate-400 uppercase">Big Bags</span>
          </div>
        </div>
      </div>
      <div className="text-right">
         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-0.5">Peso Aprox.</p>
         <p className={`text-lg font-black ${colorClass}`}>≈ {formatWeight(calculateWeight(bags))} kg</p>
      </div>
    </div>
  );

  return (
    <div className="w-full px-4 pb-8 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center mb-6 pt-2">
        <button 
          onClick={onBack}
          className="mr-4 p-3 bg-white shadow-md shadow-slate-200/50 border border-slate-100 rounded-2xl text-slate-600 hover:bg-slate-50 transition-all active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
           <h2 className="text-3xl font-black text-[#3b4e8d] uppercase tracking-tighter">Farinha</h2>
           <p className="text-xs text-slate-400 font-bold tracking-widest uppercase">Estoque armazenado</p>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center py-20 text-slate-400">
           <div className="w-10 h-10 border-4 border-slate-200 border-t-[#3b4e8d] rounded-full animate-spin mb-4"></div>
           <span className="text-xs font-bold uppercase tracking-widest">Carregando estoque...</span>
        </div>
      ) : (
        <div className="space-y-4">
          
          {/* Badge de Última Atualização */}
          {lastUpdateText ? (
            <div className="mb-6 bg-blue-50/80 border border-blue-200/60 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-sm animate-fadeIn backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-1 opacity-70">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-[#3b4e8d]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-[10px] font-bold text-[#3b4e8d] uppercase tracking-widest">Status da Informação</span>
                </div>
                <p className="text-[#3b4e8d] font-black text-2xl tracking-tight leading-none mt-1">
                    {lastUpdateText}
                </p>
            </div>
          ) : (
            <div className="mb-6 bg-slate-50 border border-slate-200 rounded-2xl p-3 text-center">
                 <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Data de atualização não disponível</p>
            </div>
          )}

          {/* Card Especial (Azul) */}
          <StockCard 
            label="Especial Tipo 1" 
            bags={stock.special} 
            colorClass="text-blue-700" 
            bgClass="bg-blue-50" 
            iconColor="#1d4ed8"
          />

          {/* Card Comum (Verde) */}
          <StockCard 
            label="Comum Tipo 2" 
            bags={stock.common} 
            colorClass="text-emerald-700" 
            bgClass="bg-emerald-50" 
            iconColor="#047857"
          />

          {/* Card Inteira (Amarelo) */}
          <StockCard 
            label="Inteira Tipo 3" 
            bags={stock.whole} 
            colorClass="text-amber-700" 
            bgClass="bg-amber-50" 
            iconColor="#b45309"
          />

          {/* Card Cola (Roxo) */}
          <StockCard 
            label="Cola" 
            bags={stock.glue} 
            colorClass="text-purple-700" 
            bgClass="bg-purple-50" 
            iconColor="#7e22ce"
          />

          {/* Resumo Geral */}
          <div className="mt-8 bg-slate-800 rounded-[2rem] p-6 text-center shadow-xl relative overflow-hidden group">
             <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-emerald-500 to-purple-500"></div>
             {/* Efeito de brilho sutil */}
             <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-10 transition-opacity"></div>
             
             <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Peso total de farinhas em estoque</p>
             <div className="flex flex-col items-center justify-center">
                <span className="text-4xl font-black text-white tracking-tighter">
                   ≈ {formatWeight(totalWeight)}
                </span>
                <span className="text-sm font-bold text-slate-500 mt-1">kg de farinha</span>
             </div>
          </div>

        </div>
      )}
    </div>
  );
};