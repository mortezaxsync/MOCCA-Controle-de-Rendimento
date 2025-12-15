import React from 'react';
import { BigBagIcon } from './BigBagIcon';

interface HomeMenuProps {
  onNavigate: (view: 'calculator' | 'history' | 'stock-view' | 'stock-control') => void;
}

export const HomeMenu: React.FC<HomeMenuProps> = ({ onNavigate }) => {
  return (
    <div className="w-full px-6 pb-8 animate-fadeIn flex flex-col items-center">
      
      <div className="text-center mb-8 mt-2">
        <h2 className="text-slate-500 font-bold uppercase tracking-widest text-xs mb-1">Bem-vindo ao</h2>
        <h1 className="text-2xl font-black text-[#3b4e8d]">Controle de Rendimento</h1>
      </div>

      <div className="w-full space-y-5">
        
        {/* Card: Calcular */}
        <button 
          onClick={() => onNavigate('calculator')}
          className="w-full bg-white p-6 rounded-[2rem] shadow-xl shadow-blue-900/5 border border-slate-100 flex items-center justify-between group active:scale-[0.98] transition-all duration-300 hover:border-blue-200 hover:shadow-2xl hover:shadow-blue-900/10"
        >
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 group-hover:scale-110 shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="text-left">
              <h3 className="text-xl font-black text-slate-800 group-hover:text-blue-700 transition-colors">NOVA EXTRAÇÃO</h3>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Calcular rendimento</p>
            </div>
          </div>
          <div className="text-slate-300 group-hover:translate-x-1 transition-transform group-hover:text-blue-400">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
             </svg>
          </div>
        </button>

        {/* Card: Histórico -> Extração */}
        <button 
          onClick={() => onNavigate('history')}
          className="w-full bg-white p-6 rounded-[2rem] shadow-xl shadow-blue-900/5 border border-slate-100 flex items-center justify-between group active:scale-[0.98] transition-all duration-300 hover:border-indigo-200 hover:shadow-2xl hover:shadow-indigo-900/10"
        >
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 group-hover:scale-110 shadow-sm">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
               </svg>
            </div>
            <div className="text-left">
              <h3 className="text-xl font-black text-slate-800 group-hover:text-indigo-700 transition-colors">EXTRAÇÃO</h3>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Histórico de Rendimento</p>
            </div>
          </div>
          <div className="text-slate-300 group-hover:translate-x-1 transition-transform group-hover:text-indigo-400">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
             </svg>
          </div>
        </button>

        {/* Separator */}
        <div className="w-full border-t border-slate-200/60 my-2"></div>

        {/* Card: Farinha (Visualização) */}
        <button 
          onClick={() => onNavigate('stock-view')}
          className="w-full bg-slate-50 p-5 rounded-[2rem] shadow-sm border border-slate-200 flex items-center justify-between group active:scale-[0.98] transition-all duration-300 hover:bg-white hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-900/5 hover:scale-[1.01]"
        >
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-500 group-hover:text-emerald-600 group-hover:border-emerald-100 group-hover:bg-emerald-50 transition-all duration-300 group-hover:scale-110">
               <BigBagIcon className="w-7 h-7" />
            </div>
            <div className="text-left">
              <h3 className="text-lg font-black text-slate-700 group-hover:text-emerald-700 transition-colors">FARINHA</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider group-hover:text-emerald-400/80 transition-colors">Estoque armazenado</p>
            </div>
          </div>
          <div className="text-slate-300 group-hover:translate-x-1 transition-transform group-hover:text-emerald-400">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
             </svg>
          </div>
        </button>

        {/* Card: Farinha Controle (Edição) */}
        <button 
          onClick={() => onNavigate('stock-control')}
          className="w-full bg-slate-50 p-5 rounded-[2rem] shadow-sm border border-slate-200 flex items-center justify-between group active:scale-[0.98] transition-all duration-300 hover:bg-white hover:border-[#3b4e8d] hover:shadow-lg hover:shadow-blue-900/5 hover:scale-[1.01]"
        >
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-500 group-hover:text-[#3b4e8d] group-hover:border-blue-100 group-hover:bg-blue-50 transition-all duration-300 group-hover:scale-110">
               <BigBagIcon className="w-7 h-7" withEditBadge={true} />
            </div>
            <div className="text-left">
              <h3 className="text-lg font-black text-slate-700 group-hover:text-[#3b4e8d] transition-colors">FARINHA CONTROLE</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider group-hover:text-blue-400/80 transition-colors">Estoque e controle</p>
            </div>
          </div>
          <div className="text-slate-300 group-hover:translate-x-1 transition-transform group-hover:text-[#3b4e8d]">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
             </svg>
          </div>
        </button>

      </div>
    </div>
  );
};