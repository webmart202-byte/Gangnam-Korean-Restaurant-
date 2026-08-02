import React, { useEffect } from 'react';
import { CartItem } from '../types';
import { ShoppingBag, X, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
}) => {
  if (!isOpen) return null;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const totalAmount = cartItems.reduce((sum, item) => sum + item.selectedPrice * item.quantity, 0);

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('mn-MN').format(amount) + '₮';
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/85 backdrop-blur-sm transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#0C0A09] border-l border-white/10 text-[#F5F2ED] flex flex-col shadow-2xl">
          
          {/* Drawer Header with Close Button */}
          <div className="p-5 border-b border-white/10 flex items-center justify-between bg-[#141210]">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-sm bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/20">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-light text-lg text-white">
                  Захиалгын Сагс
                </h3>
                <p className="text-[10px] uppercase tracking-[0.2em] text-white/50">
                  Нийт {cartItems.reduce((a, b) => a + b.quantity, 0)} хоол сонгогдсон
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-sm text-white/60 hover:text-[#C5A059] hover:bg-white/5 transition-colors flex items-center gap-1 text-xs"
              title="Гарах (Exit)"
              aria-label="Exit Cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Body Items */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cartItems.length === 0 ? (
              <div className="text-center py-16 text-white/40 space-y-3 font-sans">
                <ShoppingBag className="w-12 h-12 mx-auto stroke-1 text-white/30" />
                <p className="text-sm text-white/70">Таны сагс одоогоор хоосон байна.</p>
                <p className="text-xs text-white/40 font-light">Цэснээс амтат хоолоо сонгон сагсандаа нэмнэ үү.</p>
              </div>
            ) : (
              cartItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-sm border border-white/10 bg-[#141210] flex gap-3 items-center justify-between"
                >
                  <img
                    src={item.menuItem.image}
                    alt={item.menuItem.name}
                    className="w-16 h-16 rounded-sm object-cover border border-white/10"
                  />

                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif text-sm font-light text-white truncate">
                      {item.menuItem.name}
                    </h4>
                    {item.selectedPortion && (
                      <span className="text-[10px] text-[#C5A059] bg-[#C5A059]/10 px-1.5 py-0.5 rounded-xs border border-[#C5A059]/30 block w-fit my-0.5 uppercase tracking-wider">
                        {item.selectedPortion.label}
                      </span>
                    )}
                    <p className="text-xs text-[#C5A059] font-bold mt-1">
                      {formatPrice(item.selectedPrice)}
                    </p>
                  </div>

                  {/* Quantity controls */}
                  <div className="flex flex-col items-end gap-2">
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      className="text-red-400/60 hover:text-red-400 text-xs p-1 transition-colors"
                      title="Усгах"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center gap-1.5 border border-white/15 rounded-sm bg-[#0C0A09] px-2 py-1">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, -1)}
                        className="p-0.5 text-[#C5A059] hover:text-white"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-bold text-white w-4 text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, 1)}
                        className="p-0.5 text-[#C5A059] hover:text-white"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Drawer Footer Total & Proceed */}
          {cartItems.length > 0 && (
            <div className="p-5 border-t border-white/10 bg-[#141210] space-y-4 font-sans">
              <div className="flex items-center justify-between">
                <span className="text-xs text-white/60 uppercase tracking-widest">Нийт төлөх дүн:</span>
                <span className="font-serif font-bold text-xl text-[#C5A059]">
                  {formatPrice(totalAmount)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onProceedToCheckout();
                }}
                className="w-full flex items-center justify-center gap-2 bg-[#C5A059] hover:bg-[#b59049] text-black font-bold py-3.5 rounded-sm uppercase tracking-[0.2em] text-xs shadow-xl transition-all"
              >
                <span>Үргэлжлүүлэх (Захиалга баталгаажуулах)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
