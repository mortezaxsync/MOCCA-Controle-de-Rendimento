import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { subscribeToHistory, subscribeToStock, SavedExtraction, StockData } from '../firebase';

interface DataContextType {
  history: SavedExtraction[];
  stock: StockData;
  loadingHistory: boolean;
  loadingStock: boolean;
}

const DataContext = createContext<DataContextType>({
  history: [],
  stock: { common: 0, special: 0, whole: 0, glue: 0 },
  loadingHistory: true,
  loadingStock: true,
});

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [history, setHistory] = useState<SavedExtraction[]>([]);
  const [stock, setStock] = useState<StockData>({ common: 0, special: 0, whole: 0, glue: 0 });
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [loadingStock, setLoadingStock] = useState(true);

  useEffect(() => {
    // Inicia os listeners assim que o App abre e mantém a conexão viva
    // Adicionado tratamento de erro para parar o spinner mesmo se falhar
    const unsubHistory = subscribeToHistory(
      (data) => {
        setHistory(data);
        setLoadingHistory(false);
      },
      (error) => {
        console.error("Falha ao carregar histórico:", error);
        setLoadingHistory(false); // Para o spinner de carregamento infinito
      }
    );

    const unsubStock = subscribeToStock(
      (data) => {
        setStock(data);
        setLoadingStock(false);
      },
      (error) => {
        console.error("Falha ao carregar estoque:", error);
        setLoadingStock(false); // Para o spinner de carregamento infinito
      }
    );

    return () => {
      unsubHistory();
      unsubStock();
    };
  }, []);

  return (
    <DataContext.Provider value={{ history, stock, loadingHistory, loadingStock }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);