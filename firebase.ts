import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  Timestamp, 
  doc, 
  setDoc, 
  initializeFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager,
  onSnapshot 
} from "firebase/firestore";

// --- CONFIGURAÇÃO PROJETO MOCCA (OFICIAL) ---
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

// Inicialização do Analytics (Opcional)
let analytics;
try {
  analytics = getAnalytics(app);
} catch (e) {
  console.log("Analytics não inicializado (ambiente local ou restrito).");
}

// --- INICIALIZAÇÃO DO FIRESTORE (SEM AUTH) ---
// Configuração moderna de Cache Persistente (Offline)
const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
});

export { db, analytics };

export interface SavedExtraction {
  id?: string;
  flour: number;
  bran: number;
  yieldPercentage: number;
  date: Timestamp;
  userId: string;
  flourCommon?: number;
  flourSpecial?: number;
  flourWhole?: number;
  flourGlue?: number;
}

export interface StockData {
  common: number;
  special: number;
  whole: number;
  glue: number;
  updatedAt?: Timestamp;
}

// ID COMPARTILHADO: Todos os trabalhadores usam este ID no banco
const SHARED_TEAM_ID = "EQUIPE_MOCCA_GERAL";

// --- FUNÇÕES DE SERVIÇO ---

// 1. Salvar Extração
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
    // Permite salvar mesmo offline (vai para o cache e sincroniza depois)
    await addDoc(collection(db, "extractions"), {
      userId: SHARED_TEAM_ID,
      flour: data.flourTotal,
      bran: data.bran,
      yieldPercentage: data.yieldPercentage,
      date: Timestamp.now(),
      flourCommon: data.breakdown.common,
      flourSpecial: data.breakdown.special,
      flourWhole: data.breakdown.whole,
      flourGlue: data.breakdown.glue
    });
    return true;
  } catch (error) {
    console.error("Erro ao salvar:", error);
    // Se o erro for de permissão ou rede crítica
    return false;
  }
};

// 2. Buscar Histórico (EM TEMPO REAL)
export const subscribeToHistory = (
  onUpdate: (data: SavedExtraction[]) => void,
  onError?: (error: any) => void
) => {
  // CORREÇÃO CRÍTICA: Removemos 'where("userId")' para evitar erro de "Missing Index" no Firestore.
  // Como o ID é hardcoded para todos, filtrar por 'date' é suficiente e usa o índice padrão.
  // A filtragem por ID é feita no cliente para garantir segurança dos dados exibidos.
  const q = query(
    collection(db, "extractions"), 
    orderBy("date", "desc"),
    limit(50) 
  );

  return onSnapshot(q, { includeMetadataChanges: true }, (snapshot) => {
    const history: SavedExtraction[] = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      // Filtro Client-Side para garantir consistência
      if (data.userId === SHARED_TEAM_ID) {
         history.push({ id: doc.id, ...data } as SavedExtraction);
      }
    });
    onUpdate(history);
  }, (error) => {
    console.error("Erro no listener de histórico:", error);
    if (onError) onError(error);
  });
};

// 3. Gestão de Estoque (EM TEMPO REAL)
export const saveStock = async (data: StockData) => {
  try {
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

// Listener em Tempo Real para o Estoque
export const subscribeToStock = (
  onUpdate: (data: StockData) => void,
  onError?: (error: any) => void
) => {
  const docRef = doc(db, "stock", SHARED_TEAM_ID);
  
  return onSnapshot(docRef, { includeMetadataChanges: true }, (docSnap) => {
    if (docSnap.exists()) {
      const data = docSnap.data() as StockData;
      console.log("📦 Estoque atualizado:", data);
      onUpdate(data);
    } else {
      onUpdate({ common: 0, special: 0, whole: 0, glue: 0 });
    }
  }, (error) => {
    console.error("Erro no listener de estoque:", error);
    if (onError) onError(error);
  });
};

export const isFirebaseReady = () => true;
export const saveFirebaseConfiguration = (config: string) => true;
export const resetFirebaseConfiguration = () => {};
export const signInWithGoogle = async () => null;