import React, { useState, useEffect } from 'react';
import { Category, MenuItem, CartItem, PortionOption, CustomerUser, Order, BannerSettings, DEFAULT_BANNER_SETTINGS, BankAccountSettings, DEFAULT_BANK_SETTINGS } from './types';
import { LocationBanner } from './components/LocationBanner';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MenuSection } from './components/MenuSection';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { OrderModal } from './components/OrderModal';
import { AuthModal } from './components/AuthModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminPanel } from './components/AdminPanel';

export function App() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [bannerSettings, setBannerSettings] = useState<BannerSettings>(DEFAULT_BANNER_SETTINGS);
  const [bankSettings, setBankSettings] = useState<BankAccountSettings>(DEFAULT_BANK_SETTINGS);
  const [customerUser, setCustomerUser] = useState<CustomerUser | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  // Modals state
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState<boolean>(false);

  useEffect(() => {
    loadData();
    // Load persisted user if any in localStorage
    const savedUser = localStorage.getItem('gangnam_user');
    if (savedUser) {
      try {
        setCustomerUser(JSON.parse(savedUser));
      } catch (e) {
        console.error('Error parsing stored user:', e);
      }
    }
  }, []);

  const loadData = async () => {
    try {
      const [catRes, menuRes, bannerRes, bankRes] = await Promise.all([
        fetch('/api/categories'),
        fetch('/api/menu'),
        fetch('/api/banner-settings'),
        fetch('/api/bank-settings'),
      ]);
      if (catRes.ok) setCategories(await catRes.json());
      if (menuRes.ok) setMenuItems(await menuRes.json());
      if (bannerRes.ok) setBannerSettings(await bannerRes.json());
      if (bankRes.ok) setBankSettings(await bankRes.json());
    } catch (err) {
      console.error('Error loading restaurant data:', err);
    }
  };

  const handleAddToCart = (item: MenuItem, selectedPortion?: PortionOption, notes?: string) => {
    const cartItemId = `${item.id}-${selectedPortion ? selectedPortion.label : 'base'}`;
    const selectedPrice = selectedPortion ? selectedPortion.price : item.price;

    setCartItems((prev) => {
      const existingIdx = prev.findIndex((ci) => ci.id === cartItemId);
      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].quantity += 1;
        return updated;
      } else {
        return [
          ...prev,
          {
            id: cartItemId,
            menuItem: item,
            quantity: 1,
            selectedPortion,
            selectedPrice,
            notes,
          },
        ];
      }
    });
  };

  const handleUpdateCartQuantity = (cartItemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((ci) => {
          if (ci.id === cartItemId) {
            const newQty = ci.quantity + delta;
            return newQty > 0 ? { ...ci, quantity: newQty } : null;
          }
          return ci;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleRemoveFromCart = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((ci) => ci.id !== cartItemId));
  };

  const handleLoginSuccess = (user: CustomerUser) => {
    setCustomerUser(user);
    localStorage.setItem('gangnam_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCustomerUser(null);
    localStorage.removeItem('gangnam_user');
  };

  const handleOrderCreated = (order: Order) => {
    setCartItems([]);
  };

  const scrollToMenu = () => {
    setActiveTab('menu');
    const el = document.getElementById('menu-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // If Admin logged in, show Admin Dashboard view
  if (adminToken) {
    return (
      <AdminPanel
        token={adminToken}
        onLogout={() => setAdminToken(null)}
        onRefreshData={loadData}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0C0A09] text-[#F5F2ED] selection:bg-[#C5A059] selection:text-black relative">
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] bg-artistic-dots z-0" />
      <div className="relative z-10 flex flex-col min-h-screen">
      
      {/* 1. Clickable Info Location Banner */}
      <LocationBanner />

      {/* 2. Top Luxury Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'menu') {
            const el = document.getElementById('menu-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          } else if (tab === 'about') {
            const el = document.getElementById('about-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
        cartCount={cartItems.reduce((sum, item) => sum + item.quantity, 0)}
        onOpenCart={() => setIsCartOpen(true)}
        user={customerUser}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenOrderModal={() => setIsOrderModalOpen(true)}
      />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* Hero Section */}
        <HeroSection
          onExploreMenu={scrollToMenu}
          onOrderOnline={() => setIsOrderModalOpen(true)}
          bannerSettings={bannerSettings}
        />

        {/* Menu Section */}
        <MenuSection
          categories={categories}
          menuItems={menuItems}
          onAddToCart={handleAddToCart}
        />

        {/* About & Location Section */}
        <AboutSection bannerSettings={bannerSettings} />
      </main>

      {/* 3. Footer with Hidden Admin Link at absolute bottom */}
      <Footer onOpenAdmin={() => setIsAdminLoginOpen(true)} />

      {/* Modals & Drawers */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveFromCart}
        onProceedToCheckout={() => setIsOrderModalOpen(true)}
      />

      <OrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        cartItems={cartItems}
        user={customerUser}
        onLoginPrompt={() => setIsAuthModalOpen(true)}
        onOrderCreated={handleOrderCreated}
        bankSettings={bankSettings}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        user={customerUser}
        onLoginSuccess={handleLoginSuccess}
        onLogout={handleLogout}
      />

      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onLoginSuccess={(token) => setAdminToken(token)}
      />

      </div>
    </div>
  );
}

export default App;
