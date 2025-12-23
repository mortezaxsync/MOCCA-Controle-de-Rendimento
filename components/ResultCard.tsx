import React from 'react';

interface ResultCardProps {
  label: string;
  value: string;
  unit: string;
  colorTheme: 'blue' | 'red' | 'green' | 'yellow' | 'purple' | 'brown' | 'emerald' | 'amber' | 'black';
}

export const ResultCard: React.FC<ResultCardProps> = ({ label, value, unit, colorTheme }) => {
  const getThemeClasses = () => {
    switch (colorTheme) {
      case 'blue': // Especial
        return 'bg-blue-50 text-blue-800 border-blue-200 ring-1 ring-blue-100';
      case 'emerald': // Comum (Verde)
        return 'bg-emerald-50 text-emerald-800 border-emerald-200 ring-1 ring-emerald-100';
      case 'red': // Inteira (Vermelho Sangue - Nova Cor)
        return 'bg-red-50 text-red-900 border-red-200 ring-1 ring-red-100';
      case 'black': // Cola (Preto - Nova Cor)
        return 'bg-slate-100 text-slate-900 border-slate-300 ring-1 ring-slate-200';
      case 'amber': // Legacy support if needed, or mapped to Red elsewhere
        return 'bg-amber-50 text-amber-900 border-amber-200 ring-1 ring-amber-100';
      case 'purple': // Legacy support
        return 'bg-purple-50 text-purple-900 border-purple-200 ring-1 ring-purple-100';
      case 'brown': // Farelo
        return 'bg-stone-100 text-stone-800 border-stone-300 ring-1 ring-stone-200';
      case 'green': // Total (Verde Geral)
        return 'bg-green-100 text-green-900 border-green-300 ring-1 ring-green-200';
      case 'yellow': // Rendimento
        return 'bg-yellow-50 text-yellow-900 border-yellow-200 ring-1 ring-yellow-100';
      default:
        return 'bg-gray-50 text-gray-900 border-gray-200';
    }
  };

  return (
    <div className={`${getThemeClasses()} p-3 rounded-2xl shadow-sm border flex flex-col items-center justify-center text-center min-h-[100px] transition-all duration-300 hover:shadow-md hover:scale-[1.02]`}>
      <span className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1 truncate w-full px-1">{label}</span>
      <div className="flex flex-col items-center">
        <span className="text-xl font-black tracking-tighter leading-none">{value}</span>
        {unit && <span className="text-[9px] font-bold opacity-50 mt-1">{unit}</span>}
      </div>
    </div>
  );
};