import React, { useEffect, useState } from 'react';
import { useData } from '../contexts/DataContext';
import { saveStock, StockData } from '../firebase';
import { BigBagIcon } from './BigBagIcon';

interface FlourStockControlProps {
  onBack: () => void;
}

const CounterInput = ({ 
  label, 
  value, 
  onChange, 
  colorText,
  iconColor
}: { 
  label: string, 
  value: string, 
  onChange: (val: string) => void,
  colorText: string,
  iconColor: string
}) => {
  
  const handleIncrement = () => {
    const current = parseInt(value || '0');
    onChange((current + 1).toString());
  };

  const handleDecrement = () => {
    const current = parseInt(value || '0');
    if (current > 0) {
      onChange((current - 1).toString());
    }
  };

  return (
    <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between gap-3 select-none">
      
      {/* Label Section */}
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="p-2 rounded-lg bg-slate-50 border border-slate-100 shrink-0">
           <BigBagIcon className="w-6 h-6" color={iconColor} />
        </div>
        <span className="text-xs font-bold uppercase tracking-wide text-slate-600 truncate">{label}</span>
      </div>
      
      {/* Controls Section - Grouped for alignment */}
      <div className="flex items-center bg-slate-50 rounded-xl p-1 border border-slate-100 shrink-0">
        {/* Minus */}
        <button 
          onClick={handleDecrement}
          className="w-9 h-9 flex items-center justify-center bg-white rounded-lg border border-slate-200 text-slate-400 hover:border-red-200 hover:text-red-500 active:scale-95 transition-all shadow-sm shrink-0"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
          </svg>
        </button>

        {/* Value */}
        <div className="w-12 flex items-center justify-center">
            <input 
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                value={value}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '');
                  onChange(val);
                }}
                className={`w-full text-center text-lg font-black ${colorText} bg-transparent outline-none p-0`}
                placeholder="0"
            />
        </div>

        {/* Plus */}
        <button 
          onClick={handleIncrement}
          className="w-9 h-9 flex items-center justify-center bg-white rounded-lg border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-800 active:scale-95 transition-all shadow-sm shrink-0"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
        </button>
      </div>

    </div>
  );
};

export const FlourStockControl: React.FC<FlourStockControlProps> = ({ onBack }) => {
  const { stock, loadingStock } = useData(); 
  const [saving, setSaving] = useState(false);
  
  const [special, setSpecial] = useState<string>('0');
  const [common, setCommon] = useState<string>('0');
  const [whole, setWhole] = useState<string>('0');
  const [glue, setGlue] = useState<string>('0');

  useEffect(() => {
    if (!loadingStock) {
      setSpecial(stock.special.toString());
      setCommon(stock.common.toString());
      setWhole(stock.whole.toString());
      setGlue(stock.glue.toString());
    }
  }, [stock, loadingStock]);

  const handleSave = async () => {
    if (!navigator.onLine) {
        alert("⚠️ SEM INTERNET\n\nConecte-se para salvar o estoque na nuvem.");
        return;
    }

    setSaving(true);
    
    const stockData: StockData = {
        special: parseInt(special) || 0,
        common: parseInt(common) || 0,
        whole: parseInt(whole) || 0,
        glue: parseInt(glue) || 0
    };

    const success = await saveStock(stockData);
    setSaving(false);

    if (success) {
      alert("✅ ESTOQUE SINCRONIZADO!\n\nDados atualizados em todos os aparelhos.");
      onBack();
    } else {
      alert("Erro ao atualizar. Tente novamente.");
    }
  };

  return (
    <div className="w-full px-4 pb-12 animate-fadeIn font-inter">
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
           <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Controle</h2>
           <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Atualizar Estoque</p>
        </div>
      </div>

      {loadingStock ? (
        <div className="flex flex-col items-center py-20 text-slate-400">
           <div className="w-8 h-8 border-4 border-slate-200 border-t-[#3b4e8d] rounded-full animate-spin mb-4"></div>
           <span className="text-xs font-bold uppercase tracking-widest">Sincronizando...</span>
        </div>
      ) : (
        <div className="space-y-4">
          
          <CounterInput 
            label="Especial Tipo 1"
            value={special}
            onChange={setSpecial}
            colorText="text-blue-600"
            iconColor="#2563EB"
          />

          <CounterInput 
            label="Comum Tipo 2"
            value={common}
            onChange={setCommon}
            colorText="text-emerald-600"
            iconColor="#10B981"
          />

          <CounterInput 
            label="Inteira Tipo 3"
            value={whole}
            onChange={setWhole}
            colorText="text-red-600"
            iconColor="#DC2626"
          />

          <CounterInput 
            label="Cola"
            value={glue}
            onChange={setGlue}
            colorText="text-slate-800"
            iconColor="#171717"
          />

          <button
              onClick={handleSave}
              disabled={saving}
              className="w-full text-white bg-[#3b4e8d] hover:bg-[#2d3b6b] focus:ring-4 focus:ring-blue-300 font-bold rounded-xl text-sm px-5 py-4 text-center transition-all shadow-md uppercase tracking-widest active:scale-[0.98] mt-6 flex items-center justify-center gap-2"
            >
              {saving ? (
                  <span>Salvando...</span>
              ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    SALVAR ATUALIZAÇÃO
                  </>
              )}
          </button>

        </div>
      )}
    </div>
  );
};