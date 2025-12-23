import React from 'react';
import { BigBagIcon } from './BigBagIcon';

interface HomeMenuProps {
  onNavigate: (view: 'calculator' | 'history' | 'stock-view' | 'stock-control') => void;
}

export const HomeMenu: React.FC<HomeMenuProps> = ({ onNavigate }) => {
  
  // Reusable Card Component for Uniformity
  const MenuCard = ({ 
    onClick, 
    icon, 
    title, 
    subtitle 
  }: { 
    onClick: () => void, 
    icon: React.ReactNode, 
    title: string, 
    subtitle: string 
  }) => (
    <button 
      onClick={onClick}
      className="w-full bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between group active:scale-[0.98] transition-all duration-200 hover:border-slate-300 hover:shadow-md"
    >
      <div className="flex items-center gap-5">
        <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-600 transition-colors group-hover:text-[#3b4e8d] group-hover:border-blue-100 group-hover:bg-blue-50">
           {icon}
        </div>
        <div className="text-left">
          <h3 className="text-lg font-bold text-slate-800 group-hover:text-[#3b4e8d] transition-colors leading-tight mb-0.5">{title}</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{subtitle}</p>
        </div>
      </div>
      <div className="text-slate-300 group-hover:translate-x-1 transition-transform group-hover:text-[#3b4e8d]">
         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
         </svg>
      </div>
    </button>
  );

  return (
    <div className="w-full px-6 pb-8 animate-fadeIn flex flex-col items-center">
      
      <div className="text-center mb-8 mt-4">
        <h2 className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mb-2">Painel de Controle</h2>
        <h1 className="text-xl font-black text-slate-800 tracking-tight">MOINHO COMERCIAL</h1>
      </div>

      <div className="w-full space-y-4">
        
        {/* 1. Farinha View - Icon: Wheat/Bag (BigBagIcon) */}
        <MenuCard 
          onClick={() => onNavigate('stock-view')}
          title="FARINHA"
          subtitle="Visualizar estoque"
          icon={<BigBagIcon className="w-7 h-7" />}
        />

        {/* 2. Histórico -> Renomeado para EXTRAÇÃO - Icon: Chart */}
        <MenuCard 
          onClick={() => onNavigate('history')}
          title="EXTRAÇÃO"
          subtitle="Registros de produção"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
        />

        {/* 3. Farinha Control -> Renomeado para FARINHA CONTROLE - Icon: Box/Inventory */}
        <MenuCard 
          onClick={() => onNavigate('stock-control')}
          title="FARINHA CONTROLE"
          subtitle="Atualizar contagem"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
          }
        />

        {/* 4. Nova Extração - Icon: Gear/Factory */}
        <MenuCard 
          onClick={() => onNavigate('calculator')}
          title="NOVA EXTRAÇÃO"
          subtitle="Calcular rendimento"
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
        />

      </div>
    </div>
  );
};