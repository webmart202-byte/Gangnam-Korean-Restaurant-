import React, { useState } from 'react';
import { ShoppingBag, User, UtensilsCrossed, Menu, X, PhoneCall } from 'lucide-react';
import { CustomerUser } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  user: CustomerUser | null;
  onOpenAuth: () => void;
  onOpenOrderModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  cartCount,
  onOpenCart,
  user,
  onOpenAuth,
  onOpenOrderModal,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Нүүр' },
    { id: 'menu', label: 'Цэс' },
    { id: 'about', label: 'Бидний тухай' },
    { id: 'contact', label: 'Холбоо барих' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0C0A09]/95 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Brand Logo */}
        <button
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-3 group text-left focus:outline-none"
        >
          <div className="w-10 h-10 rounded-sm bg-[#141210] border border-[#C5A059]/40 flex items-center justify-center shadow-lg group-hover:border-[#C5A059] transition-colors">
            <UtensilsCrossed className="w-5 h-5 text-[#C5A059]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl sm:text-2xl font-light tracking-[0.2em] text-[#C5A059] uppercase font-serif">
                GANGNAM
              </span>
              <span className="text-[10px] bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/30 px-1.5 py-0.5 rounded tracking-widest font-serif">
                강남
              </span>
            </div>
            <p className="text-[9px] text-white/50 uppercase tracking-[0.3em] font-sans font-light">
              Korean Restaurant & BBQ
            </p>
          </div>
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-10">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`text-[11px] uppercase tracking-[0.3em] font-sans transition-colors relative py-1 ${
                activeTab === item.id
                  ? 'text-[#C5A059] font-medium'
                  : 'text-white/70 hover:text-[#C5A059]'
              }`}
            >
              {item.label}
              {activeTab === item.id && (
                <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C5A059]" />
              )}
            </button>
          ))}
        </nav>

        {/* Right Action Controls */}
        <div className="flex items-center gap-3">
          
          {/* Customer Auth Button */}
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-2 px-3 py-2 rounded-sm border border-white/20 bg-white/5 hover:bg-[#C5A059]/10 hover:border-[#C5A059]/40 text-white/90 text-xs transition-all font-sans"
            title={user ? `${user.name} (${user.phone})` : 'Нэвтрэх'}
          >
            <User className="w-4 h-4 text-[#C5A059]" />
            <span className="hidden sm:inline max-w-[100px] truncate text-[11px] uppercase tracking-wider font-light">
              {user ? user.name : 'Нэвтрэх'}
            </span>
          </button>

          {/* Cart Icon Button */}
          <button
            onClick={onOpenCart}
            className="relative p-2.5 rounded-sm border border-[#C5A059]/30 bg-[#141210] hover:border-[#C5A059] text-[#C5A059] transition-all glow-gold-sm"
            aria-label="Shopping Cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[#C5A059] text-black text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-md">
                {cartCount}
              </span>
            )}
          </button>

          {/* Order Online Primary CTA */}
          <button
            onClick={onOpenOrderModal}
            className="hidden sm:flex items-center gap-2 border border-[#C5A059] text-[#C5A059] hover:bg-[#C5A059] hover:text-black font-sans text-[10px] md:text-[11px] uppercase tracking-[0.2em] px-5 py-2.5 rounded-sm transition-all transform active:scale-95"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Захиалга өгөх</span>
          </button>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-sm border border-white/20 text-[#C5A059] hover:bg-white/5"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#141210] border-b border-white/10 px-4 py-4 space-y-3">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`block w-full text-left px-3 py-2 text-xs uppercase tracking-[0.2em] font-sans ${
                activeTab === item.id
                  ? 'bg-[#C5A059]/10 text-[#C5A059] border-l-2 border-[#C5A059]'
                  : 'text-white/70 hover:bg-white/5 hover:text-[#C5A059]'
              }`}
            >
              {item.label}
            </button>
          ))}

          <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
            <button
              onClick={() => {
                onOpenOrderModal();
                setMobileMenuOpen(false);
              }}
              className="w-full bg-[#C5A059] text-black font-bold font-sans text-xs uppercase tracking-[0.2em] py-3 rounded-sm text-center"
            >
              Захиалга өгөх (Ширээ / Хүргэлт)
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
