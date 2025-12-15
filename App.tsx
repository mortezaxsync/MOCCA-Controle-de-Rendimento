import React, { useState, useEffect, Suspense, lazy, ErrorInfo, ReactNode, Component } from 'react';
import { Logo } from './components/Logo';
import { SplashScreen } from './components/SplashScreen';
import { LoginScreen } from './components/LoginScreen';

// --- Lazy Load dos Componentes Pesados ---
const Calculator = lazy(() => import('./components/Calculator').then(module => ({ default: module.Calculator })));
const HistoryView = lazy(() => import('./components/HistoryView').then(module => ({ default: module.HistoryView })));
const HomeMenu = lazy(() => import('./components/HomeMenu').then(module => ({ default: module.HomeMenu })));
const FlourStockView = lazy(() => import('./components/FlourStockView').then(module => ({ default: module.FlourStockView })));
const FlourStockControl = lazy(() => import('./components/FlourStockControl').then(module => ({ default: module.FlourStockControl })));

// --- Error Boundary ---
interface ErrorBoundaryProps {
  children?: ReactNode;
}
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null };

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

// --- Loading Spinner ---
const LoadingView = () => (
  <div className="flex flex-col items-center justify-center h-full min-h-[400px] w-full animate-fadeIn">
     <div className="w-10 h-10 border-4 border-slate-200 border-t-[#3b4e8d] rounded-full animate-spin mb-4"></div>
     <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Carregando módulo...</p>
  </div>
);

type ViewState = 'menu' | 'calculator' | 'history' | 'stock-view' | 'stock-control';

const App: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBtn, setShowInstallBtn] = useState(false);
  const [currentView, setCurrentView] = useState<ViewState>('menu');
  const [showSplash, setShowSplash] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const splashTimer = setTimeout(() => {
      setShowSplash(false);
    }, 2500);

    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallBtn(true);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    const sessionAuth = sessionStorage.getItem('mocca_auth');
    if (sessionAuth === 'true') {
      setIsAuthenticated(true);
    }

    // --- Lógica do Botão Voltar (Android Nativo) ---
    // Quando usamos Capacitor ou Webview, o botão voltar do celular dispara 'popstate'
    const handlePopState = (event: PopStateEvent) => {
      // Se voltarmos no histórico e não estivermos no menu, forçamos o menu
      // Isso impede que o app feche acidentalmente se houver histórico de navegação
      if (currentView !== 'menu') {
         setCurrentView('menu');
      }
    };
    window.addEventListener('popstate', handlePopState);
    
    return () => {
      clearTimeout(splashTimer);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [currentView]); // Dependência atualizada para ler o estado correto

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
    // Adiciona um estado no histórico para que o botão voltar funcione
    window.history.pushState({ view }, "", "");
    setCurrentView(view);
  };

  const handleBack = () => {
    // Ao clicar no botão voltar da UI, também voltamos o histórico do navegador
    if (currentView !== 'menu') {
        window.history.back();
        // O listener 'popstate' cuidará de setar a view, 
        // mas setamos manualmente aqui para garantir resposta instantânea
        setCurrentView('menu'); 
    }
  };

  if (showSplash) {
    return <SplashScreen />;
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-200 flex flex-col items-center justify-center pt-4 pb-4 px-4">
         <div className="w-full max-w-md mx-auto">
             <LoginScreen onLogin={handleLogin} />
         </div>
         <p className="text-center text-slate-400 text-xs mt-6 mb-safe fixed bottom-4 font-bold">
           &copy; {new Date().getFullYear()} Mocca Moinho Comercial
         </p>
      </div>
    );
  }

  // Conteúdo Principal com Lazy Loading
  const renderContent = () => {
    const SafeRender = (Component: React.ElementType) => (
      <ErrorBoundary>
        <Suspense fallback={<LoadingView />}>
           <Component onBack={handleBack} onNavigate={handleNavigate} />
        </Suspense>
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
    <div className="min-h-screen bg-slate-200 flex flex-col items-center justify-start pt-4 pb-4 px-4 sm:justify-center animate-fadeIn">
      
      <div className="w-full max-w-md mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden relative min-h-[85vh] flex flex-col border border-white/50">
            
            <div className="absolute top-4 right-4 z-10 flex gap-2">
               {showInstallBtn && (
                 <button
                    onClick={handleInstallClick}
                    className="p-2 bg-blue-600 text-white rounded-full shadow-lg animate-bounce"
                    aria-label="Instalar App"
                 >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                 </button>
               )}
            </div>

            <div className="pt-8 px-8 shrink-0">
                 <Logo />
            </div>
            
            <div className="flex-grow">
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

        <p className="text-center text-slate-400 text-xs mt-6 mb-safe pb-2 font-bold">
          &copy; {new Date().getFullYear()} Mocca Moinho Comercial
        </p>
      </div>
    </div>
  );
};

export default App;