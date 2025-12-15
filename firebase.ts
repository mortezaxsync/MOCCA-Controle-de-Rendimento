import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore, collection, addDoc, query, where, orderBy, getDocs, Timestamp, doc, setDoc, getDoc, enableIndexedDbPersistence, initializeFirestore, CACHE_SIZE_UNLIMITED } from "firebase/firestore";

// --- CONFIGURAÇÃO PROJETO MOCCA (OFICIAL) ---
// Chaves fornecidas para o projeto mocca-62337
const firebaseConfig = {
  apiKey: "AIzaSyBjWF7a0TR7cYzYELSgFt4Qv8m8Nj_rowY",
  authDomain: "mocca-62337.firebaseapp.com",
  projectId: "mocca-62337",
  storageBucket: "mocca-62337.firebasestorage.app",
  messagingSenderId: "673316672390",
  appId: "1:673316672390:web:f21f0fe220f25d7ea8d207",
  measurementId: "G-VN849CFSVB"
};

// Inicialização do App
const app = initializeApp(firebaseConfig);

// Inicialização do Analytics (Opcional, mas incluído conforme solicitado)
// Nota: Em ambientes nativos restritos, o analytics pode falhar silenciosamente, o que é normal.
let analytics;
try {
  analytics = getAnalytics(app);
} catch (e) {
  console.log("Analytics não inicializado (ambiente local ou restrito).");
}

// Inicializa o Firestore com suporte a Cache Offline (CRITICO PARA APK MOBILE)
// Isso força o app a guardar dados no celular quando sem internet
const db = initializeFirestore(app, {
  cacheSizeBytes: CACHE_SIZE_UNLIMITED
});

// Tenta habilitar a persistência offline (funciona no Android/Chrome)
enableIndexedDbPersistence(db).catch((err) => {
  if (err.code == 'failed-precondition') {
      console.warn('Persistência falhou: Múltiplas abas abertas.');
  } else if (err.code == 'unimplemented') {
      console.warn('Navegador não suporta persistência offline.');
  }
});

export { db, analytics };

export interface SavedExtraction {
  id?: string;
  flour: number; // Total de farinha (soma)
  bran: number;
  yieldPercentage: number;
  date: Timestamp;
  userId: string;
  // Novos campos opcionais (para detalhamento)
  flourCommon?: number;
  flourSpecial?: number;
  flourWhole?: number;
  flourGlue?: number;
}

// Interface para Estoque
export interface StockData {
  common: number; // Quantidade de Bags
  special: number;
  whole: number;
  glue: number;
  updatedAt?: Timestamp;
}

// ID COMPARTILHADO: Todos os trabalhadores usam este ID no banco
const SHARED_TEAM_ID = "EQUIPE_MOCCA_GERAL";

// Funções de Serviço

// 1. Salvar Extração (Modo Compartilhado)
interface SaveData {
  flourTotal: number;
  bran: number;
  yieldPercentage: number;
  breakdown: {
    common: number;
    special: number;
    whole: number;
    glue: number;
  }
}

export const saveExtraction = async (data: SaveData) => {
  try {
    await addDoc(collection(db, "extractions"), {
      userId: SHARED_TEAM_ID, // ID Único para todos
      flour: data.flourTotal, // Mantém compatibilidade com visualização antiga
      bran: data.bran,
      yieldPercentage: data.yieldPercentage,
      date: Timestamp.now(),
      // Salva o detalhamento
      flourCommon: data.breakdown.common,
      flourSpecial: data.breakdown.special,
      flourWhole: data.breakdown.whole,
      flourGlue: data.breakdown.glue
    });
    return true;
  } catch (error) {
    console.error("Erro ao salvar:", error);
    return false;
  }
};

// 2. Buscar Histórico (Modo Compartilhado)
export const getHistory = async (): Promise<SavedExtraction[]> => {
  try {
    const q = query(
      collection(db, "extractions"), 
      where("userId", "==", SHARED_TEAM_ID), // Busca apenas dados da equipe
      orderBy("date", "desc")
    );
    
    const querySnapshot = await getDocs(q);
    const history: SavedExtraction[] = [];
    
    querySnapshot.forEach((doc) => {
      history.push({ id: doc.id, ...doc.data() } as SavedExtraction);
    });
    
    return history;
  } catch (error: any) {
    console.error("Erro ao buscar histórico:", error);
    return [];
  }
};

// 3. Gestão de Estoque (Singleton - Um registro por equipe)
export const saveStock = async (data: StockData) => {
  try {
    // Usa setDoc com o ID fixo da equipe para sempre atualizar o mesmo registro
    await setDoc(doc(db, "stock", SHARED_TEAM_ID), {
      ...data,
      updatedAt: Timestamp.now(),
      userId: SHARED_TEAM_ID
    });
    return true;
  } catch (error) {
    console.error("Erro ao salvar estoque:", error);
    return false;
  }
};

export const getStock = async (): Promise<StockData | null> => {
  try {
    const docRef = doc(db, "stock", SHARED_TEAM_ID);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data() as StockData;
    } else {
      // Retorna zerado se não existir ainda
      return { common: 0, special: 0, whole: 0, glue: 0 };
    }
  } catch (error) {
    console.error("Erro ao buscar estoque:", error);
    return null;
  }
};

// Helper de compatibilidade
export const isFirebaseReady = () => true;

// Funções legadas (mantidas para evitar erros de importação)
export const saveFirebaseConfiguration = (config: string) => true;
export const resetFirebaseConfiguration = () => {};
// Mock do Google Auth para compatibilidade de tipos se necessário
export const signInWithGoogle = async () => null;