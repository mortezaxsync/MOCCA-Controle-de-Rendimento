import React, { useEffect, useState } from 'react';
import { getStock, saveStock, StockData } from '../firebase';
import { BigBagIcon } from './BigBagIcon';

interface FlourStockControlProps {
  onBack: () => void;
}

// Subcomponente de Contador
const CounterInput = ({ 
  label, 
  value, 
  onChange, 
  colorBorder,
  colorText,
  iconColor
}: { 
  label: string, 
  value: string, 
  onChange: (val: string) => void,
  colorBorder: string,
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
    <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 transition-all hover:shadow-md">
      <div className="flex items-center gap-3 w-full sm:w-auto">
        <div className={`p-2.5 rounded-xl bg-slate-50`}>
           <BigBagIcon className="w-8 h-8" color={iconColor} />
        </div>
        <span className={`text-sm font-black uppercase tracking-wide ${colorText}`}>{label}</span>
      </div>
      
      <div className="flex items-center gap-3 bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
        {/* Botão Menos */}
        <button 
          onClick={handleDecrement}
          className="w-10 h-10 flex items-center justify-center bg-white rounded-xl shadow-sm border border-slate-200 text-slate-400 hover:text-red-500 hover:border-red-200 active:scale-90 transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
          </svg>
        </button>

        {/* Display Valor */}
        <div className="min-w-[60px] text-center">
            <input 
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                value={value}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '');
                  onChange(val);
                }}
                className={`w-full text-center text-2xl font-black ${colorText} bg-transparent outline-none`}
                placeholder="0"
            />
            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-wider -mt-1">Big Bags</p>
        </div>

        {/* Botão Mais */}
        <button 
          onClick={handleIncrement}
          className={`w-10 h-10 flex items-center justify-center bg-white rounded-xl shadow-sm border border-slate-200 hover:border-${colorBorder.replace('border-', '')} hover:bg-slate-50 active:scale-90 transition-all ${colorText}`}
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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Inputs
  const [special, setSpecial] = useState<string>('0');
  const [common, setCommon] = useState<string>('0');
  const [whole, setWhole] = useState<string>('0');
  const [glue, setGlue] = useState<string>('0');

  useEffect(() => {
    loadStock();
  }, []);

  const loadStock = async () => {
    setLoading(true);
    const data = await getStock();
    if (data) {
      setSpecial(data.special.toString());
      setCommon(data.common.toString());
      setWhole(data.whole.toString());
      setGlue(data.glue.toString());
    }
    setLoading(false);
  };

  const handleSave = async () => {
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
      alert("Estoque atualizado com sucesso!");
      onBack();
    } else {
      alert("Erro ao atualizar. Tente novamente.");
    }
  };

  return (
    <div className="w-full px-4 pb-12 animate-fadeIn">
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
           <h2 className="text-3xl font-black text-[#3b4e8d] uppercase tracking-tighter">Controle</h2>
           <p className="text-xs text-slate-400 font-bold tracking-widest uppercase">Atualizar Estoque</p>
        </div>
      </div>

      {loading ? (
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
            colorBorder="border-blue-400"
            colorText="text-blue-600"
            iconColor="#2563EB"
          />

          <CounterInput 
            label="Comum Tipo 2"
            value={common}
            onChange={setCommon}
            colorBorder="border-emerald-400"
            colorText="text-emerald-600"
            iconColor="#10B981"
          />

          <CounterInput 
            label="Inteira Tipo 3"
            value={whole}
            onChange={setWhole}
            colorBorder="border-amber-400"
            colorText="text-amber-600"
            iconColor="#F59E0B"
          />

          <CounterInput 
            label="Cola"
            value={glue}
            onChange={setGlue}
            colorBorder="border-purple-400"
            colorText="text-purple-600"
            iconColor="#8B5CF6"
          />

          <button
              onClick={handleSave}
              disabled={saving}
              className="w-full text-white bg-[#3b4e8d] hover:bg-[#2d3b6b] focus:ring-4 focus:ring-blue-300 font-black rounded-xl text-lg px-5 py-5 text-center transition-all shadow-lg shadow-blue-900/20 uppercase tracking-widest active:scale-[0.98] mt-8 flex items-center justify-center gap-2"
            >
              {saving ? (
                  <span>Salvando...</span>
              ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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