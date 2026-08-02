import React, { useState } from 'react';
import { X, Lock, User, KeyRound, AlertCircle, ShieldCheck } from 'lucide-react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (token: string) => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
}) => {
  if (!isOpen) return null;

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // IMPORTANT: Credentials MUST NOT be prefilled!
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!username.trim() || !password.trim()) {
      setErrorMsg('Нэвтрэх нэр болон нууц үгээ оруулна уу.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password: password.trim() }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Нэвтрэх нэр эсвэл нууц үг буруу байна.');
      }

      onLoginSuccess(data.token);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Сүлжээний алдаа гарлаа.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-sm bg-[#120b08] border border-amber-500/40 rounded-2xl shadow-2xl text-amber-100 overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-amber-500/20 bg-[#180f0b] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-amber-100">
                Админ Системд Нэвтрэх
              </h3>
              <p className="text-xs text-amber-200/50">
                Gangnam Restaurant Control Panel
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-amber-200/60 hover:text-amber-100 hover:bg-amber-500/10 transition-colors"
            title="Хаах (Close)"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs text-amber-200/70 mb-1">
              Админ нэр (Username):
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-500/60" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Нэвтрэх нэр"
                className="w-full bg-[#180f0b] border border-amber-500/30 rounded-lg pl-9 pr-3 py-2.5 text-xs text-amber-100 placeholder-amber-200/30 focus:outline-none focus:border-amber-400"
                autoComplete="off"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-amber-200/70 mb-1">
              Нууц үг (Password):
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-500/60" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Нууц үг"
                className="w-full bg-[#180f0b] border border-amber-500/30 rounded-lg pl-9 pr-3 py-2.5 text-xs text-amber-100 placeholder-amber-200/30 focus:outline-none focus:border-amber-400"
                autoComplete="off"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-gold-gradient bg-gold-gradient-hover text-amber-950 font-bold text-sm shadow-lg transition-all"
          >
            {isLoading ? 'Шалгаж байна...' : 'Нэвтрэх'}
          </button>
        </form>

      </div>
    </div>
  );
};
