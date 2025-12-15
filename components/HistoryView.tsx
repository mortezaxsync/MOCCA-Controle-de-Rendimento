import React, { useEffect, useState } from 'react';
import { getHistory, SavedExtraction } from '../firebase';

interface HistoryViewProps {
  onBack: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ onBack }) => {
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<SavedExtraction[]>([]);

  useEffect(() => {
      loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const data = await getHistory();
    setHistory(data);
    setLoading(false);
  };

  const formatDateParts = (timestamp: any) => {
    if (!timestamp || !timestamp.toDate) return { date: "--/--/----", time: "--:--" };
    const dateObj = timestamp.toDate();
    const date = dateObj.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const time = dateObj.toLocaleString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    return { date, time };
  };

  // Helper para renderizar linhas de dados
  const DataRow = ({ label, value, colorClass, dotColor }: { label: string, value: number, colorClass: string, dotColor: string }) => (
      <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-2">
              <div className={`w-1.5 h-1.5 rounded-full ${dotColor}`}></div>
              <span className={`text-[10px] font-bold uppercase tracking-wider ${colorClass}`}>{label}</span>
          </div>
          <div className="text-right">
              <span className="text-sm font-bold text-slate-700">{Math.round(value).toLocaleString('pt-BR')}</span>
              <span className="text-[9px] text-slate-400 ml-1">kg/h</span>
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
           <h2 className="text-3xl font-black text-[#3b4e8d] uppercase tracking-tighter">Histórico</h2>
           <p className="text-xs text-slate-400 font-bold tracking-widest uppercase">de Extrações</p>
        </div>
      </div>

      <div className="space-y-5">
           {loading ? (
             <div className="flex flex-col items-center py-20 text-slate-400">
               <div className="w-10 h-10 border-4 border-slate-200 border-t-[#3b4e8d] rounded-full animate-spin mb-4"></div>
               <span className="text-xs font-bold uppercase tracking-widest">Carregando dados...</span>
             </div>
           ) : history.length === 0 ? (
             <div className="text-center py-16 text-slate-400 bg-white rounded-[2rem] border border-dashed border-slate-300">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto mb-4 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
               </svg>
               <p className="font-bold text-lg text-slate-500">Nenhum registro.</p>
               <p className="text-sm">Faça um cálculo e salve para ver aqui.</p>
             </div>
           ) : (
             history.map((item) => {
               const branKgH = item.bran * 360;
               const { date, time } = formatDateParts(item.date);

               // Cálculo retroativo para dados antigos ou uso dos novos campos
               const common = (item.flourCommon || 0) * 360;
               const special = (item.flourSpecial || 0) * 360;
               const whole = (item.flourWhole || 0) * 360;
               const glue = (item.flourGlue || 0) * 360;
               
               // Se for registro antigo sem detalhamento, assume tudo no total 'flour'
               const legacyFlour = item.flour * 360;
               const hasBreakdown = item.flourCommon !== undefined;
               
               const totalFlourCalculated = hasBreakdown ? (common + special + whole + glue) : legacyFlour;

               return (
               <div key={item.id} className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 relative overflow-hidden">
                 
                 {/* Header Row */}
                 <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-50">
                    <div className="flex items-center gap-2">
                       <span className="text-xs font-bold text-slate-400 uppercase tracking-wide bg-slate-100 px-2 py-1 rounded-md">
                          {date}
                       </span>
                    </div>
                    <span className="text-xl font-black text-[#3b4e8d] tracking-tight">
                        {time}
                    </span>
                 </div>

                 <div className="flex gap-4">
                    {/* Lista Detalhada */}
                    <div className="flex-1 space-y-1 pr-4 border-r border-slate-50">
                        {hasBreakdown ? (
                            <>
                                <DataRow label="Comum" value={common} colorClass="text-emerald-600" dotColor="bg-emerald-500" />
                                <DataRow label="Especial" value={special} colorClass="text-blue-600" dotColor="bg-blue-600" />
                                <DataRow label="Inteira" value={whole} colorClass="text-amber-600" dotColor="bg-amber-500" />
                                <DataRow label="Cola" value={glue} colorClass="text-purple-600" dotColor="bg-purple-500" />
                            </>
                        ) : (
                            <DataRow label="Farinha (Antigo)" value={legacyFlour} colorClass="text-slate-500" dotColor="bg-slate-400" />
                        )}
                        
                        <div className="my-2 border-t border-dashed border-slate-100"></div>
                        
                        <DataRow label="Farelo" value={branKgH} colorClass="text-stone-600" dotColor="bg-stone-500" />
                    </div>

                    {/* Totais do Card */}
                    <div className="flex flex-col justify-center items-end min-w-[90px] gap-3">
                        
                        <div className="text-right">
                             <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Total Farinha</p>
                             <p className="text-lg font-black text-slate-700 leading-none">
                                 {Math.round(totalFlourCalculated).toLocaleString('pt-BR')}
                             </p>
                             <p className="text-[9px] text-slate-400">kg/h</p>
                        </div>

                        <div className="text-right">
                             <p className="text-[9px] font-bold text-emerald-500 uppercase tracking-wider mb-0.5">Rendimento</p>
                             <p className="text-2xl font-black text-emerald-500 leading-none">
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