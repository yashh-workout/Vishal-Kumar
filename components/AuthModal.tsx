import React, { useState, useEffect } from 'react';
import { X, Cloud, Lock, Mail, Loader2, ArrowRight, Settings } from 'lucide-react';
import { getSupabase, saveSupabaseConfig, getSupabaseConfig, resetSupabase } from '../services/supabase';

interface AuthModalProps {
  onClose: () => void;
  onLoginSuccess: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ onClose, onLoginSuccess }) => {
  const [view, setView] = useState<'login' | 'signup' | 'config'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Config State
  const [sbUrl, setSbUrl] = useState('');
  const [sbKey, setSbKey] = useState('');

  useEffect(() => {
    const cfg = getSupabaseConfig();
    setSbUrl(cfg.url);
    setSbKey(cfg.key);
    if (!cfg.url || !cfg.key) {
        setView('config');
    }
  }, []);

  const handleConfigSave = () => {
      saveSupabaseConfig(sbUrl, sbKey);
      resetSupabase();
      setView('login');
  };

  const handleAuth = async () => {
    setLoading(true);
    setError(null);
    const supabase = getSupabase();
    
    if (!supabase) {
        setError("Configuration missing. Please set API URL and Key.");
        setLoading(false);
        return;
    }

    try {
        let result;
        if (view === 'signup') {
            result = await supabase.auth.signUp({ email, password });
        } else {
            result = await supabase.auth.signInWithPassword({ email, password });
        }

        if (result.error) throw result.error;

        if (view === 'signup' && !result.data.session) {
             setError("Check your email for the confirmation link.");
        } else if (result.data.session) {
             onLoginSuccess();
             onClose();
        }
    } catch (err: any) {
        setError(err.message || "Authentication failed");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-zinc-900 w-full max-w-sm rounded-3xl border border-zinc-800 shadow-2xl overflow-hidden relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors">
            <X className="w-6 h-6" />
        </button>

        <div className="p-8">
            <div className="w-16 h-16 rounded-2xl bg-blue-600/10 flex items-center justify-center text-blue-500 mb-6 mx-auto border border-blue-500/20">
                <Cloud className="w-8 h-8" />
            </div>

            <h2 className="text-2xl font-black text-center text-white italic tracking-tighter mb-2">
                {view === 'config' ? 'SETUP CLOUD' : view === 'login' ? 'CLOUD LOGIN' : 'CREATE ACCOUNT'}
            </h2>
            <p className="text-center text-zinc-500 text-xs font-medium mb-8">
                {view === 'config' ? 'Connect to your Supabase project' : 'Sync your workouts across devices'}
            </p>

            {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 mb-6 text-red-400 text-xs font-bold text-center">
                    {error}
                </div>
            )}

            {view === 'config' ? (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Supabase URL</label>
                        <input 
                            value={sbUrl}
                            onChange={e => setSbUrl(e.target.value)}
                            className="w-full bg-black/40 border border-zinc-700 rounded-xl p-3 text-white text-sm focus:border-blue-500 outline-none transition-colors"
                            placeholder="https://xyz.supabase.co"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Anon Key</label>
                        <input 
                            value={sbKey}
                            onChange={e => setSbKey(e.target.value)}
                            className="w-full bg-black/40 border border-zinc-700 rounded-xl p-3 text-white text-sm focus:border-blue-500 outline-none transition-colors"
                            placeholder="eyJhbGciOiJIUzI1NiIsInR5..."
                            type="password"
                        />
                    </div>
                    <button 
                        onClick={handleConfigSave}
                        className="w-full py-4 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl transition-colors mt-4"
                    >
                        Save Configuration
                    </button>
                    <p className="text-[10px] text-zinc-600 text-center mt-4">
                        Don't have one? Create a free project at <a href="https://supabase.com" target="_blank" className="text-blue-500 hover:underline">supabase.com</a>
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="relative">
                        <Mail className="absolute left-4 top-3.5 w-5 h-5 text-zinc-500" />
                        <input 
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            className="w-full bg-black/40 border border-zinc-700 rounded-xl pl-12 pr-4 py-3.5 text-white font-medium focus:border-blue-500 outline-none transition-colors placeholder-zinc-600"
                            placeholder="Email address"
                            type="email"
                        />
                    </div>
                    <div className="relative">
                        <Lock className="absolute left-4 top-3.5 w-5 h-5 text-zinc-500" />
                        <input 
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            className="w-full bg-black/40 border border-zinc-700 rounded-xl pl-12 pr-4 py-3.5 text-white font-medium focus:border-blue-500 outline-none transition-colors placeholder-zinc-600"
                            placeholder="Password"
                            type="password"
                        />
                    </div>

                    <button 
                        onClick={handleAuth}
                        disabled={loading}
                        className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-900/30 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                    >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                            <>
                                <span>{view === 'login' ? 'Log In' : 'Sign Up'}</span>
                                <ArrowRight className="w-5 h-5" />
                            </>
                        )}
                    </button>
                    
                    <div className="flex justify-between items-center mt-6">
                        <button 
                            onClick={() => setView(view === 'login' ? 'signup' : 'login')}
                            className="text-xs font-bold text-zinc-400 hover:text-white transition-colors"
                        >
                            {view === 'login' ? 'Create Account' : 'Back to Login'}
                        </button>
                        <button 
                            onClick={() => setView('config')}
                            className="text-xs font-bold text-zinc-600 hover:text-zinc-400 flex items-center gap-1 transition-colors"
                        >
                            <Settings className="w-3 h-3" /> Config
                        </button>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;