import React, { useState, useRef } from 'react';
import { ResultCard } from './ResultCard';
import { CalculationResult } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { saveExtraction } from '../firebase';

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
    
    // Converte os inputs brutos novamente para salvar a amostragem se necessário, 
    // mas a função saveExtraction usa o breakdown que passamos nos resultados.
    const success = await saveExtraction({
      flourTotal: results.flourPerHour / 360, // Recalc raw total if needed strictly for legacy total field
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
      alert("Extração salva com sucesso!");
    } else {
      alert("Erro ao salvar. Verifique a conexão.");
    }
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString('pt-BR', { maximumFractionDigits: 0, minimumFractionDigits: 0 });
  };

  // Cores fixas solicitadas
  const COLORS_MAP = {
    common: '#10B981', // Verde (Emerald 500)
    special: '#2563EB', // Azul (Blue 600)
    whole: '#F59E0B', // Amarelo (Amber 500)
    glue: '#8B5CF6',   // Roxo (Violet 500)
    bran: '#78350F'    // Marrom (Stone 800ish)
  };

  const chartData = results ? [
    { name: 'Comum', value: results.breakdown.common, color: COLORS_MAP.common },
    { name: 'Especial', value: results.breakdown.special, color: COLORS_MAP.special },
    { name: 'Inteira', value: results.breakdown.whole, color: COLORS_MAP.whole },
    { name: 'Cola', value: results.breakdown.glue, color: COLORS_MAP.glue },
    { name: 'Farelo', value: results.branPerHour, color: COLORS_MAP.bran },
  ] : [];

  return (
    <div className="w-full px-4 pb-12 animate-fadeIn">
        
        {/* Header Bar */}
        <div className="flex items-center mb-6">
            <button 
                onClick={onBack}
                className="p-2 mr-3 text-slate-400 hover:text-slate-600 transition-colors bg-white rounded-xl border border-slate-100 shadow-sm"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
            </button>
            <h2 className="text-xl font-black text-slate-700 uppercase tracking-tight">Nova Extração</h2>
        </div>

        {/* Input Section */}
        <div className="space-y-6">
          
          {/* Bloco Farinhas */}
          <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-4">
                <div className="w-1 h-4 bg-[#3b4e8d] rounded-full"></div>
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Amostras de Farinha (kg)</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                <InputField 
                    label="Comum" 
                    value={flourCommon} 
                    onChange={(e) => handleInputChange(e, setFlourCommon)} 
                    borderColor="focus:border-emerald-400"
                />
                <InputField 
                    label="Especial" 
                    value={flourSpecial} 
                    onChange={(e) => handleInputChange(e, setFlourSpecial)} 
                    borderColor="focus:border-blue-400"
                />
                <InputField 
                    label="Inteira" 
                    value={flourWhole} 
                    onChange={(e) => handleInputChange(e, setFlourWhole)} 
                    borderColor="focus:border-amber-400"
                />
                <InputField 
                    label="Cola" 
                    value={flourGlue} 
                    onChange={(e) => handleInputChange(e, setFlourGlue)} 
                    borderColor="focus:border-purple-400"
                />
            </div>
          </div>

          {/* Bloco Farelo */}
          <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-4">
                <div className="w-1 h-4 bg-stone-600 rounded-full"></div>
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Amostra de Farelo (kg)</h3>
            </div>
            <InputField 
                label="Farelo Total" 
                value={branSample} 
                onChange={(e) => handleInputChange(e, setBranSample)} 
                isFullWidth
                colorClass="text-stone-700 focus:ring-stone-400"
                borderColor="focus:border-stone-400"
            />
          </div>

          <button
              onClick={handleCalculate}
              className="w-full text-white bg-[#3b4e8d] hover:bg-[#2d3b6b] focus:ring-4 focus:ring-blue-300 font-black rounded-xl text-lg px-5 py-4 text-center transition-all shadow-lg shadow-blue-900/20 uppercase tracking-widest active:scale-[0.98] mt-4"
            >
              CALCULAR EXTRAÇÃO
          </button>

        </div>

        {/* Results Section */}
        {results && (
          <div ref={resultsRef} className="mt-10 animate-fadeIn space-y-6 scroll-mt-6">
            
            <div className="flex items-center justify-center relative my-8">
               <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="w-full border-t border-slate-300"></div>
               </div>
               <div className="relative flex justify-center">
                  <span className="bg-slate-200 px-4 text-sm text-slate-500 font-bold uppercase tracking-widest">Resultados / Hora</span>
               </div>
            </div>

            {/* Grid Detalhado - Cada farinha tem seu card */}
            <div className="grid grid-cols-2 gap-3">
              {/* Comum */}
              <ResultCard
                label="Comum"
                value={formatNumber(results.breakdown.common)}
                unit="kg/h"
                colorTheme="emerald"
              />
              {/* Especial */}
              <ResultCard
                label="Especial"
                value={formatNumber(results.breakdown.special)}
                unit="kg/h"
                colorTheme="blue"
              />
              {/* Inteira */}
              <ResultCard
                label="Inteira"
                value={formatNumber(results.breakdown.whole)}
                unit="kg/h"
                colorTheme="amber"
              />
              {/* Cola */}
              <ResultCard
                label="Cola"
                value={formatNumber(results.breakdown.glue)}
                unit="kg/h"
                colorTheme="purple"
              />
            </div>
            
            {/* Farelo em destaque separado */}
            <div className="grid grid-cols-1 gap-3">
               <ResultCard
                label="Farelo"
                value={formatNumber(results.branPerHour)}
                unit="kg/h"
                colorTheme="brown"
              />
            </div>

            {/* Totais Gerais */}
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 mt-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 text-center">Totais Gerais</h3>
                <div className="grid grid-cols-2 gap-4">
                    <ResultCard
                        label="Total Farinha"
                        value={formatNumber(results.flourPerHour)}
                        unit="kg/h"
                        colorTheme="green"
                    />
                    <ResultCard
                        label="Rendimento"
                        value={`${results.yieldPercentage.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`}
                        unit="final"
                        colorTheme="yellow"
                    />
                </div>
            </div>

            {/* Visual Chart - Layout Fixed */}
            {/* Removido overflow-hidden e aumentada altura para h-96 */}
            <div className="bg-white rounded-3xl p-6 shadow-xl border border-slate-100 flex flex-col items-center relative mt-6">
               <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6 mt-2">Distribuição de Produção</h3>
               
               {/* Container aumentado para 96 (384px) para acomodar o gráfico + legenda sem cortes */}
               <div className="relative h-96 w-full flex items-center justify-center">
                 <ResponsiveContainer width="100%" height="100%">
                   <PieChart margin={{ top: 0, left: 0, right: 0, bottom: 0 }}>
                     <Pie
                       data={chartData}
                       cx="50%"
                       cy="50%" // Mantém o centro vertical do gráfico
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

                 {/* Center Content Overlay - Ajustado padding bottom para alinhar visualmente com o centro da rosca */}
                 <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-12">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Total Moído</span>
                    <span className="text-3xl font-black text-slate-700 tracking-tighter">
                      {formatNumber(results.totalPerHour)}
                    </span>
                    <span className="text-[9px] font-medium text-slate-400">kg/h</span>
                 </div>
               </div>

               {/* Botão de Guardar na Nuvem */}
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
                       GUARDAR EXTRAÇÃO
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

// Subcomponente simples para os inputs
interface InputFieldProps {
    label: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    isFullWidth?: boolean;
    colorClass?: string;
    borderColor?: string;
}

const InputField: React.FC<InputFieldProps> = ({ 
    label, 
    value, 
    onChange, 
    isFullWidth = false, 
    colorClass = "text-slate-700 focus:ring-blue-100",
    borderColor = "focus:border-blue-500"
}) => (
    <div className={isFullWidth ? "col-span-2" : ""}>
        <label className="block text-slate-400 font-bold mb-1 ml-1 text-[10px] uppercase tracking-wide">
            {label}
        </label>
        <input
            type="text"
            inputMode="numeric"
            placeholder="0,00"
            value={value}
            onChange={onChange}
            className={`w-full bg-slate-50 border border-slate-200 ${colorClass} ${borderColor} text-xl font-bold rounded-xl focus:ring-4 focus:outline-none block p-3 shadow-inner transition-all text-center placeholder:text-slate-300`}
        />
    </div>
);