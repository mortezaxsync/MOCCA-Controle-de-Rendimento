import React from 'react';
import { useData } from '../contexts/DataContext';

interface HistoryViewProps {
  onBack: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ onBack }) => {
  const { history, loadingHistory } = useData();

  const formatDateParts = (timestamp: any) => {
    if (!timestamp || !timestamp.toDate) return { date: "--/--/----", time: "--:--" };
    const dateObj = timestamp.toDate();
    const date = dateObj.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const time = dateObj.toLocaleString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    return { date, time };
  };

  const DataRow = ({ label, value, colorClass, dotColor }: { label: string, value: number, colorClass: string, dotColor: string }) => (
      <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-2">
              <div className={`w-1.5 h-1.5 rounded-full ${dotColor}`}></div>
              <span className={`text-[10px] font-bold uppercase tracking-wider text-slate-500`}>{label}</span>
          </div>
          <div className="text-right">
              <span className={`text-sm font-bold ${colorClass}`}>{Math.round(value).toLocaleString('pt-BR')}</span>
              <span className="text-[9px] text-slate-400 ml-1">kg/h</span>
          </div>
      </div>
  );

  return (
    <div className="w-full px-4 pb-8 animate-fadeIn font-inter">
      {/* Header */}
      <div className="flex items-center mb-8">
        <button 
          onClick={onBack}
          className="p-3 mr-4 text-slate-500 hover:text-slate-800 transition-colors bg-white rounded-xl border border-slate-200 shadow-sm active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
           <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Histórico</h2>
           <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Registros de produção</p>
        </div>
      </div>

      <div className="space-y-4">
           {loadingHistory ? (
             <div className="flex flex-col items-center py-20 text-slate-400">
               <div className="w-8 h-8 border-4 border-slate-200 border-t-[#3b4e8d] rounded-full animate-spin mb-4"></div>
               <span className="text-xs font-bold uppercase tracking-widest">Carregando...</span>
             </div>
           ) : history.length === 0 ? (
             <div className="text-center py-16 text-slate-400 bg-white rounded-2xl border border-dashed border-slate-300">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto mb-3 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
               </svg>
               <p className="font-bold text-sm text-slate-500">Nenhum registro</p>
             </div>
           ) : (
             history.map((item) => {
               const branKgH = item.bran * 360;
               const { date, time } = formatDateParts(item.date);
               const common = (item.flourCommon || 0) * 360;
               const special = (item.flourSpecial || 0) * 360;
               const whole = (item.flourWhole || 0) * 360;
               const glue = (item.flourGlue || 0) * 360;
               const legacyFlour = item.flour * 360;
               const hasBreakdown = item.flourCommon !== undefined;
               const totalFlourCalculated = hasBreakdown ? (common + special + whole + glue) : legacyFlour;

               return (
               <div key={item.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm transition-all duration-200 hover:shadow-md">
                 
                 {/* Header Row */}
                 <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                       <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
                          {date}
                       </span>
                    </div>
                    <span className="text-lg font-bold text-slate-700 tracking-tight">
                        {time}
                    </span>
                 </div>

                 <div className="flex gap-4">
                    <div className="flex-1 space-y-0.5 pr-4 border-r border-slate-100">
                        {hasBreakdown ? (
                            <>
                                <DataRow label="Comum" value={common} colorClass="text-emerald-600" dotColor="bg-emerald-500" />
                                <DataRow label="Especial" value={special} colorClass="text-blue-600" dotColor="bg-blue-600" />
                                <DataRow label="Inteira" value={whole} colorClass="text-red-700" dotColor="bg-red-600" />
                                <DataRow label="Cola" value={glue} colorClass="text-slate-800" dotColor="bg-slate-900" />
                            </>
                        ) : (
                            <DataRow label="Farinha" value={legacyFlour} colorClass="text-slate-600" dotColor="bg-slate-400" />
                        )}
                        <div className="my-1.5 border-t border-dashed border-slate-100"></div>
                        <DataRow label="Farelo" value={branKgH} colorClass="text-stone-600" dotColor="bg-stone-500" />
                    </div>

                    <div className="flex flex-col justify-center items-end min-w-[80px] gap-3">
                        <div className="text-right">
                             <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Total</p>
                             <p className="text-lg font-black text-slate-800 leading-none">
                                 {Math.round(totalFlourCalculated).toLocaleString('pt-BR')}
                             </p>
                        </div>

                        <div className="text-right">
                             <p className="text-[9px] font-bold text-[#3b4e8d] uppercase tracking-wider mb-0.5">Rend.</p>
                             <p className="text-xl font-black text-[#3b4e8d] leading-none">
                                 {item.yieldPercentage.toFixed(1)}%
                             </p>
                        </div>
                    </div>
                 </div>

               </div>
             )})
           )}
      </div>
    </div>
  );
};