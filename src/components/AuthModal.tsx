import React, { useState, useEffect } from 'react';
import { CustomerUser, Order } from '../types';
import { X, User, Phone, Lock, Clock, ShoppingBag, LogOut, AlertCircle, CheckCircle2 } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: CustomerUser | null;
  onLoginSuccess: (user: CustomerUser) => void;
  onLogout: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  user,
  onLoginSuccess,
  onLogout,
}) => {
  if (!isOpen) return null;

  const [phone, setPhone] = useState<string>('');
  const [pin, setPin] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState<boolean>(false);

  useEffect(() => {
    if (user) {
      fetchUserOrders(user.phone);
    }
  }, [user]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const fetchUserOrders = async (userPhone: string) => {
    setLoadingOrders(true);
    try {
      const res = await fetch(`/api/orders?phone=${encodeURIComponent(userPhone)}`);
      if (res.ok) {
        const data = await res.json();
        setUserOrders(data);
      }
    } catch (err) {
      console.error('Error fetching user orders:', err);
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!phone || phone.trim().length < 8) {
      setErrorMsg('Утасны дугаараа доод тал нь 8 оронтой оруулна уу.');
      return;
    }
    if (!pin || pin.length !== 4) {
      setErrorMsg('4 оронтой PIN нууц кодоо оруулна уу.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/customer-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phone.trim(), pin: pin.trim(), name: name.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Нэвтрэхэд алдаа гарлаа.');
      }

      onLoginSuccess(data.user);
      fetchUserOrders(data.user.phone);
    } catch (err: any) {
      setErrorMsg(err.message || 'Сүлжээний алдаа гарлаа.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('mn-MN').format(amount) + '₮';
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-[#120b08] border border-amber-500/30 rounded-2xl shadow-2xl text-amber-100 overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-amber-500/20 bg-[#180f0b] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-amber-100">
                {user ? 'Миний Хуудас' : 'Хэрэглэгчийн Нэвтрэх'}
              </h3>
              <p className="text-xs text-amber-200/50">
                Утасны дугаар ба 4 оронтой PIN код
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

        {/* Content */}
        {user ? (
          /* Logged In View */
          <div className="p-6 space-y-6">
            <div className="p-4 rounded-xl bg-[#180f0b] border border-amber-500/20 flex items-center justify-between">
              <div>
                <h4 className="font-serif font-bold text-base text-amber-200">{user.name}</h4>
                <p className="text-xs text-amber-200/60 font-mono">Утас: {user.phone}</p>
              </div>

              <button
                onClick={onLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-950/40 border border-red-500/30 text-red-300 text-xs font-bold hover:bg-red-900/60 transition-all"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Орохоо болих</span>
              </button>
            </div>

            {/* Orders History */}
            <div>
              <h4 className="font-serif font-bold text-sm text-amber-300 mb-3 flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-amber-400" />
                Миний Захиалгын Түүх
              </h4>

              {loadingOrders ? (
                <p className="text-xs text-amber-200/50">Захиалга ачаалж байна...</p>
              ) : userOrders.length === 0 ? (
                <div className="p-4 rounded-xl bg-[#180f0b] text-center text-xs text-amber-200/40">
                  Та одоогоор захиалга хийгээгүй байна.
                </div>
              ) : (
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {userOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-3 rounded-xl bg-[#180f0b] border border-amber-500/15 text-xs space-y-1.5"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-mono font-bold text-amber-400">{ord.orderNumber}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                          {ord.status === 'pending'
                            ? 'Хүлээгдэж байна'
                            : ord.status === 'confirmed'
                            ? 'Баталгаажсан'
                            : ord.status === 'preparing'
                            ? 'Бэлтгэж байна'
                            : ord.status === 'completed'
                            ? 'Биелсэн'
                            : ord.status}
                        </span>
                      </div>

                      <div className="flex justify-between text-amber-200/60 text-[11px]">
                        <span>Төрөл: {ord.orderType === 'table_reservation' ? 'Ширээ захиалга' : 'Хүргэлт'}</span>
                        <span className="font-bold text-amber-200">{formatPrice(ord.totalAmount)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Login / Register Form */
          <form onSubmit={handleLoginSubmit} className="p-6 space-y-4">
            
            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label className="block text-xs text-amber-200/70 mb-1">
                Нэр (Заавал биш):
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Болд"
                className="w-full bg-[#180f0b] border border-amber-500/30 rounded-lg p-2.5 text-xs text-amber-100 placeholder-amber-200/30 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs text-amber-200/70 mb-1">
                Утасны дугаар (+976):
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-500/60" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="99906015"
                  className="w-full bg-[#180f0b] border border-amber-500/30 rounded-lg pl-9 pr-3 py-2.5 text-xs text-amber-100 placeholder-amber-200/30 focus:outline-none focus:border-amber-400"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-amber-200/70 mb-1">
                4 оронтой PIN код:
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-500/60" />
                <input
                  type="password"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="••••"
                  className="w-full bg-[#180f0b] border border-amber-500/30 rounded-lg pl-9 pr-3 py-2.5 text-xs text-amber-100 tracking-widest placeholder-amber-200/30 focus:outline-none focus:border-amber-400"
                  required
                />
              </div>
              <span className="text-[10px] text-amber-200/40 mt-1 block">
                Анх удаа нэвтэрч байгаа бол нууц 4 оронтой тоогоо өөрөө зохиож оруулна.
              </span>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-gold-gradient bg-gold-gradient-hover text-amber-950 font-bold text-sm shadow-lg transition-all"
            >
              {isLoading ? 'Уншиж байна...' : 'Нэвтрэх / Бүртгүүлэх'}
            </button>
          </form>
        )}

      </div>
    </div>
  );
};
