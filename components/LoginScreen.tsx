import React, { useState } from 'react';
import { Logo } from './Logo';

interface LoginScreenProps {
  onLogin: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Senha simples para a equipe (pode ser alterada aqui)
    if (password === '1430' || password.toLowerCase() === 'mocca') {
      onLogin();
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-sm mx-auto p-6 animate-fadeIn">
      <div className="mb-8 scale-90">
        <Logo />
      </div>

      <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-slate-100 w-full">
        <h2 className="text-2xl font-black text-[#3b4e8d] text-center mb-2">CONTROLE MOINHO</h2>
        <p className="text-center text-slate-400 text-xs mb-8 uppercase tracking-widest font-bold">
          Insira a senha do moinho
        </p>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <input
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Senha"
              className={`w-full bg-slate-50 border-2 ${error ? 'border-red-400 bg-red-50' : 'border-slate-200 focus:border-[#3b4e8d]'} text-center text-3xl font-black text-[#3b4e8d] rounded-2xl p-4 outline-none transition-all placeholder:text-slate-200 tracking-widest`}
              autoFocus
            />
            {error && (
              <p className="text-red-500 text-xs font-bold text-center mt-2 animate-bounce">
                Senha incorreta
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-[#3b4e8d] hover:bg-[#2d3b6b] text-white font-black py-4 rounded-xl shadow-lg shadow-blue-900/20 transform transition-all active:scale-95 uppercase tracking-widest"
          >
            Entrar
          </button>
        </form>

        <p className="text-center text-[10px] text-slate-300 mt-6">
          Dica: A senha padrão é 1430
        </p>
      </div>
    </div>
  );
};