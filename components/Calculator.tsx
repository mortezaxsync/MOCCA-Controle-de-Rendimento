import React, { useState, useRef } from 'react';
import { ResultCard } from './ResultCard';
import { CalculationResult } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { saveExtraction } from '../firebase';

interface InputFieldProps {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  // Focus color retained for UX, but default border is now standard
  focusColor?: string;
  isFullWidth?: boolean;
}

const InputField: React.FC<InputFieldProps> = ({ 
  label, 
  value, 
  onChange, 
  focusColor = "focus:border-[#3b4e8d]",
  isFullWidth = false,
}) => (
  <div className={isFullWidth ? "w-full" : ""}>
    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1 mb-2">
      {label}
    </label>
    <div className="relative group">
      <input
        type="tel"
        inputMode="decimal"
        value={value}
        onChange={onChange}
        placeholder="0,00"
        className={`w-full bg-white border border-slate-200 text-slate-700 text-lg font-bold rounded-xl p-4 outline-none transition-all placeholder:text-slate-300 shadow-sm ${focusColor} focus:ring-1 focus:ring-opacity-20 focus:ring-current`}
      />
      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
        <span className="text-xs font-bold text-slate-400 uppercase">kg</span>
      </div>
    </div>
  </div>
);

interface CalculatorProps {
  onBack: () => void;
}

export const Calculator: React.FC<CalculatorProps> = ({ onBack }) => {
  // Inputs separados
  const [flourCommon, setFlourCommon] = useState<string>('');
  const [flourSpecial, setFlourSpecial] = useState<string>('');
  const [flourWhole, setFlourWhole] = useState<string>('');
  const [flourGlue, setFlourGlue] = useState<string>('');
  
  const [branSample, setBranSample] = useState<string>('');
  
  const [results, setResults] = useState<CalculationResult | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Helper de formatação (divide por 100)
  const formatValue = (value: string) => {
    const digits = value.replace(/\D/g, '');
    if (!digits) return '';
    const numberValue = Number(digits) / 100;
    return numberValue.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: React.Dispatch<React.SetStateAction<string>>
  ) => {
    const formatted = formatValue(e.target.value);
    setter(formatted);
  };

  const parseFormattedNumber = (str: string) => {
    if (!str) return 0;
    const cleanStr = str.replace(/\./g, '').replace(',', '.');
    return parseFloat(cleanStr);
  };

  const resetForm = () => {
    setFlourCommon('');
    setFlourSpecial('');
    setFlourWhole('');
    setFlourGlue('');
    setBranSample('');
    setResults(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCalculate = () => {
    // Parse inputs
    const commonRaw = parseFormattedNumber(flourCommon);
    const specialRaw = parseFormattedNumber(flourSpecial);
    const wholeRaw = parseFormattedNumber(flourWhole);
    const glueRaw = parseFormattedNumber(flourGlue);
    const branRaw = parseFormattedNumber(branSample);

    const totalRawFlour = commonRaw + specialRaw + wholeRaw + glueRaw;

    if (totalRawFlour < 0 || branRaw < 0) {
      alert("Os valores não podem ser negativos.");
      return;
    }

    // Permitir calcular se pelo menos UM campo tiver valor
    if (totalRawFlour === 0 && branRaw === 0) {
       alert("Preencha ao menos um campo de farinha ou farelo.");
       return;
    }

    // Cálculo: Valor * 360 = kg/h
    const commonPerHour = commonRaw * 360;
    const specialPerHour = specialRaw * 360;
    const wholePerHour = wholeRaw * 360;
    const gluePerHour = glueRaw * 360;
    
    const flourPerHour = totalRawFlour * 360; 
    const branPerHour = branRaw * 360;
    const totalPerHour = flourPerHour + branPerHour;
    
    const yieldPercentage = totalPerHour > 0 ? (flourPerHour / totalPerHour) * 100 : 0;

    setResults({
      flourPerHour,
      branPerHour,
      totalPerHour,
      yieldPercentage,
      breakdown: {
        common: commonPerHour,
        special: specialPerHour,
        whole: wholePerHour,
        glue: gluePerHour
      }
    });

    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleSave = async () => {
    if (!results || !results.breakdown) return;
    
    setIsSaving(true);
    
    const success = await saveExtraction({
      flourTotal: results.flourPerHour / 360, 
      bran: results.branPerHour / 360,
      yieldPercentage: results.yieldPercentage,
      breakdown: {
          common: results.breakdown.common / 360,
          special: results.breakdown.special / 360,
          whole: results.breakdown.whole / 360,
          glue: results.breakdown.glue / 360
      }
    });

    setIsSaving(false);

    if (success) {
      alert("✅ SUCESSO!\n\nExtração salva na nuvem. A tela será limpa para o próximo cálculo.");
      resetForm();
    } else {
      alert("Erro ao salvar. Verifique se o banco de dados está disponível.");
    }
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString('pt-BR', { maximumFractionDigits: 0, minimumFractionDigits: 0 });
  };

  const COLORS_MAP = {
    common: '#10B981', // Verde
    special: '#2563EB', // Azul
    whole: '#DC2626',   // Inteira: Vermelho (Red 600)
    glue: '#171717',    // Cola: Preto (Neutral 900)
    bran: '#78350F'     // Farelo
  };

  const chartData = results ? [
    { name: 'Comum', value: results.breakdown.common, color: COLORS_MAP.common },
    { name: 'Especial', value: results.breakdown.special, color: COLORS_MAP.special },
    { name: 'Inteira', value: results.breakdown.whole, color: COLORS_MAP.whole },
    { name: 'Cola', value: results.breakdown.glue, color: COLORS_MAP.glue },
    { name: 'Farelo', value: results.branPerHour, color: COLORS_MAP.bran },
  ] : [];

  return (
    <div className="w-full px-4 pb-12 animate-fadeIn font-inter">
        
        {/* Header Bar */}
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
               <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Nova Extração</h2>
               <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Inserir dados de produção</p>
            </div>
        </div>

        {/* Input Section */}
        <div className="space-y-6">
          
          {/* Bloco Farinhas */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-slate-100 rounded-lg">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                   </svg>
                </div>
                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Amostras de Farinha</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-x-4 gap-y-6">
                <InputField 
                    label="Comum" 
                    value={flourCommon} 
                    onChange={(e) => handleInputChange(e, setFlourCommon)} 
                    focusColor="focus:border-emerald-500"
                />
                <InputField 
                    label="Especial" 
                    value={flourSpecial} 
                    onChange={(e) => handleInputChange(e, setFlourSpecial)} 
                    focusColor="focus:border-blue-500"
                />
                <InputField 
                    label="Inteira" 
                    value={flourWhole} 
                    onChange={(e) => handleInputChange(e, setFlourWhole)} 
                    focusColor="focus:border-red-600"
                />
                <InputField 
                    label="Cola" 
                    value={flourGlue} 
                    onChange={(e) => handleInputChange(e, setFlourGlue)} 
                    focusColor="focus:border-slate-800"
                />
            </div>
          </div>

          {/* Bloco Farelo */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-slate-100 rounded-lg">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                   </svg>
                </div>
                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Amostra de Farelo</h3>
            </div>
            <InputField 
                label="Farelo Total" 
                value={branSample} 
                onChange={(e) => handleInputChange(e, setBranSample)} 
                isFullWidth
                focusColor="focus:border-stone-500"
            />
          </div>

          <button
              onClick={handleCalculate}
              className="w-full text-white bg-[#3b4e8d] hover:bg-[#2d3b6b] focus:ring-4 focus:ring-blue-300 font-bold rounded-xl text-sm px-5 py-4 text-center transition-all shadow-md uppercase tracking-widest active:scale-[0.98] mt-2"
            >
              Calcular Extração
          </button>

        </div>

        {/* Results Section */}
        {results && (
          <div ref={resultsRef} className="mt-10 animate-fadeIn space-y-6 scroll-mt-6">
            
            <div className="flex items-center justify-center relative my-8">
               <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="w-full border-t border-slate-200"></div>
               </div>
               <div className="relative flex justify-center">
                  <span className="bg-slate-50 px-4 text-xs text-slate-400 font-bold uppercase tracking-widest">Resultados</span>
               </div>
            </div>

            {/* Grid Detalhado - Cada farinha tem seu card */}
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="Comum" value={formatNumber(results.breakdown.common)} unit="kg/h" colorTheme="emerald" />
              <ResultCard label="Especial" value={formatNumber(results.breakdown.special)} unit="kg/h" colorTheme="blue" />
              <ResultCard label="Inteira" value={formatNumber(results.breakdown.whole)} unit="kg/h" colorTheme="red" />
              <ResultCard label="Cola" value={formatNumber(results.breakdown.glue)} unit="kg/h" colorTheme="black" />
            </div>
            
            <div className="grid grid-cols-1 gap-3">
               <ResultCard label="Farelo" value={formatNumber(results.branPerHour)} unit="kg/h" colorTheme="brown" />
            </div>

            {/* Totais Gerais */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 mt-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 text-center">Totais Gerais</h3>
                <div className="grid grid-cols-2 gap-4">
                    <ResultCard label="Total Farinha" value={formatNumber(results.flourPerHour)} unit="kg/h" colorTheme="green" />
                    <ResultCard label="Rendimento" value={`${results.yieldPercentage.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`} unit="final" colorTheme="yellow" />
                </div>
            </div>

            {/* Visual Chart - Clean Container */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col items-center relative mt-6">
               <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6 mt-2">Distribuição</h3>
               
               <div className="relative h-96 w-full block">
                 <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
                   <PieChart margin={{ top: 0, left: 0, right: 0, bottom: 0 }}>
                     <Pie
                       data={chartData}
                       cx="50%"
                       cy="50%"
                       innerRadius={80}
                       outerRadius={110}
                       paddingAngle={2}
                       dataKey="value"
                       startAngle={90}
                       endAngle={-270}
                       stroke="none"
                     >
                       {chartData.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={entry.color} />
                       ))}
                     </Pie>
                     <Tooltip 
                       formatter={(value: number) => [`${formatNumber(value)} kg/h`, 'Produção']}
                       contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                       itemStyle={{ color: '#1e293b', fontWeight: 600 }}
                     />
                     <Legend 
                        iconType="circle" 
                        layout="horizontal" 
                        verticalAlign="bottom" 
                        align="center"
                        wrapperStyle={{ fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', paddingTop: '20px', paddingBottom: '10px' }}
                     />
                   </PieChart>
                 </ResponsiveContainer>

                 <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-12">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Total</span>
                    <span className="text-3xl font-black text-slate-700 tracking-tighter">
                      {formatNumber(results.totalPerHour)}
                    </span>
                    <span className="text-[9px] font-medium text-slate-400">kg/h</span>
                 </div>
               </div>

               <div className="w-full mt-2 border-t border-slate-100 pt-6">
                 <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="w-full flex items-center justify-center gap-2 bg-[#4285F4] hover:bg-[#3367d6] text-white font-bold py-4 rounded-xl transition-all shadow-md active:scale-95 disabled:opacity-70 uppercase tracking-wider text-sm"
                 >
                   {isSaving ? (
                     <span>Salvando...</span>
                   ) : (
                     <>
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                         <path d="M7.707 10.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V6h5a2 2 0 012 2v7a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 01-2-2V8a2 2 0 012-2h5v5.586l-1.293-1.293zM9 4a1 1 0 012 0v2H9V4z" />
                       </svg>
                       GUARDAR NA NUVEM
                     </>
                   )}
                 </button>
               </div>
            </div>

          </div>
        )}
    </div>
  );
};