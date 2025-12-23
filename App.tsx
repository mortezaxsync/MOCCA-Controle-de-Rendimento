import React, { useState, useEffect, ErrorInfo, ReactNode } from 'react';
import { Logo } from './components/Logo';
import { SplashScreen } from './components/SplashScreen';
import { LoginScreen } from './components/LoginScreen';
import { DataProvider } from './contexts/DataContext';

// --- Importação Direta (Eager Loading) para Navegação Instantânea ---
import { Calculator } from './components/Calculator';
import { HistoryView } from './components/HistoryView';
import { HomeMenu } from './components/HomeMenu';
import { FlourStockView } from './components/FlourStockView';
import { FlourStockControl } from './components/FlourStockControl';

// --- Error Boundary ---
interface ErrorBoundaryProps {
  children?: ReactNode;
}
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    error: null
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center p-6 text-center h-full min-h-[300px]">
          <div className="bg-red-50 p-6 rounded-3xl border border-red-100 w-full">
            <div className="text-3xl mb-2">⚠️</div>
            <h2 className="text-lg font-black text-red-900 mb-1">Erro ao carregar</h2>
            <p className="text-xs text-red-700 mb-4 font-medium">
              Não foi possível exibir esta tela.
            </p>
            <button 
              onClick={() => window.location.reload()}
              className="bg-red-600 text-white font-bold py-2 px-4 rounded-xl shadow-md active:scale-95 transition-transform uppercase tracking-widest text-[10px]"
            >
              Tentar Novamente
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

type ViewState = 'menu' | 'calculator' | 'history' | 'stock-view' | 'stock-control';

const App: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBtn, setShowInstallBtn] = useState(false);
  const [currentView, setCurrentView] = useState<ViewState>('menu');
  const [showSplash, setShowSplash] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    // --- 1. Definições de Handlers (Antes de usar) ---
    
    // Handler do botão voltar do Android/Navegador
    const handlePopState = (event: PopStateEvent) => {
      if (currentView !== 'menu') {
         setCurrentView('menu');
      }
    };

    // Handlers de Conexão
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    // --- 2. Lógica de Inicialização ---

    // Splash Timer
    const splashTimer = setTimeout(() => {
      setShowSplash(false);
    }, 2500);

    // Session Auth
    const sessionAuth = sessionStorage.getItem('mocca_auth');
    if (sessionAuth === 'true') {
      setIsAuthenticated(true);
    }

    // --- 3. Registro de Eventos ---
    
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // --- 4. PWA Install Prompt (Apenas se não for Standalone/APK) ---
    let handleBeforeInstallPrompt: ((e: any) => void) | null = null;
    
    // Verificação robusta para Capacitor (APK) ou modo Standalone (iOS/Android Web)
    const isCapacitor = (window as any).Capacitor !== undefined;
    const isStandalone = isCapacitor || window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
    
    if (!isStandalone) {
        handleBeforeInstallPrompt = (e: any) => {
          e.preventDefault();
          setDeferredPrompt(e);
          setShowInstallBtn(true);
        };
        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    }

    // --- 5. Cleanup Function ---
    return () => {
        clearTimeout(splashTimer);
        window.removeEventListener('popstate', handlePopState);
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
        
        if (handleBeforeInstallPrompt) {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        }
    };
  }, [currentView]);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setShowInstallBtn(false);
    }
  };

  const handleLogin = () => {
    setIsAuthenticated(true);
    sessionStorage.setItem('mocca_auth', 'true');
    setCurrentView('menu');
  };

  const handleNavigate = (view: ViewState) => {
    window.history.pushState({ view }, "", "");
    setCurrentView(view);
  };

  const handleBack = () => {
    if (currentView !== 'menu') {
        window.history.back();
        setCurrentView('menu'); 
    }
  };

  if (showSplash) {
    return <SplashScreen />;
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center pt-4 pb-4 px-4">
         <div className="w-full max-w-md mx-auto">
             <LoginScreen onLogin={handleLogin} />
         </div>
      </div>
    );
  }

  const renderContent = () => {
    const SafeRender = (Component: React.ElementType) => (
      <ErrorBoundary>
         <Component onBack={handleBack} onNavigate={handleNavigate} />
      </ErrorBoundary>
    );

    switch (currentView) {
      case 'calculator':
        return SafeRender(Calculator);
      case 'history':
        return SafeRender(HistoryView);
      case 'stock-view':
        return SafeRender(FlourStockView);
      case 'stock-control':
        return SafeRender(FlourStockControl);
      case 'menu':
      default:
        return SafeRender(HomeMenu);
    }
  };

  return (
    <DataProvider>
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-start pt-4 pb-4 px-4 sm:justify-center animate-fadeIn font-inter text-slate-800">
        
        {!isOnline && (
           <div className="fixed top-0 left-0 right-0 bg-red-500 text-white text-xs font-bold text-center py-2 z-50 shadow-md animate-fadeIn">
              ⚠️ SEM INTERNET - MODO OFFLINE (NÃO SALVA NA NUVEM)
           </div>
        )}

        <div className={`w-full max-w-md mx-auto ${!isOnline ? 'mt-6' : ''}`}>
          {/* Main App Container - Uniform Background */}
          <div className="bg-slate-50 rounded-3xl shadow-xl overflow-hidden relative min-h-[85vh] flex flex-col border border-slate-200/60">
              
              <div className="absolute top-4 right-4 z-10 flex gap-2">
                 {showInstallBtn && (
                   <button
                      onClick={handleInstallClick}
                      className="p-2 bg-[#3b4e8d] text-white rounded-full shadow-lg animate-bounce"
                      aria-label="Instalar App"
                   >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                   </button>
                 )}
              </div>

              <div className="pt-8 px-8 shrink-0 bg-slate-50">
                   <Logo />
              </div>
              
              <div className="flex-grow bg-slate-50">
                 {renderContent()}
              </div>
          </div>
          
          {showInstallBtn && (
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-50 flex items-center justify-between md:hidden animate-fadeIn">
              <div className="flex items-center gap-3">
                 <div className="bg-[#3b4e8d] p-2 rounded-lg">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                 </div>
                 <div className="text-sm">
                    <p className="font-bold text-slate-800">Instalar Mocca App</p>
                    <p className="text-xs text-slate-500">Adicione à sua tela inicial</p>
                 </div>
              </div>
              <button
                  onClick={handleInstallClick}
                  className="bg-[#3b4e8d] text-white text-sm font-bold py-2 px-4 rounded-lg"
              >
                  INSTALAR
              </button>
            </div>
          )}

          <p className="text-center text-slate-400 text-[10px] mt-6 mb-safe pb-2 font-medium tracking-wide">
            &copy; {new Date().getFullYear()} MOCCA MOINHO COMERCIAL
          </p>
        </div>
      </div>
    </DataProvider>
  );
};

export default App;