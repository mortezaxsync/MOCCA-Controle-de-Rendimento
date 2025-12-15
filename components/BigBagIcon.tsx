import React from 'react';

interface BigBagIconProps {
  className?: string;
  color?: string;
  withEditBadge?: boolean; // Novo p/ adicionar o lápis
}

export const BigBagIcon: React.FC<BigBagIconProps> = ({ className = "w-10 h-10", color = "currentColor", withEditBadge = false }) => {
  return (
    <div className="relative inline-block">
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke={color} 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className={className}
      >
        {/* Alças superiores (Loops) */}
        <path d="M7 4C7 2.5 8 2 9 2C10 2 10.5 3 10.5 5" />
        <path d="M13.5 5C13.5 3 14 2 15 2C16 2 17 2.5 17 4" />
        <path d="M4 7C4 5 5 4 6 4" /> 
        <path d="M20 7C20 5 19 4 18 4" />

        {/* Corpo do Big Bag (Cúbico) */}
        <path d="M4 7H20L19.5 20C19.5 20.8 19 21.5 18 21.5H6C5 21.5 4.5 20.8 4.5 20L4 7Z" />
        
        {/* Detalhes de costura/volume */}
        <path d="M4 7L8 9L20 7" strokeOpacity="0.5" />
        <path d="M8 9V21" strokeOpacity="0.5" />
        <path d="M12 9V14" strokeOpacity="0.3" />
      </svg>
      
      {/* Badge de Edição (Lápis) se solicitado */}
      {withEditBadge && (
        <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow-sm border border-slate-100">
           <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
           </svg>
        </div>
      )}
    </div>
  );
};