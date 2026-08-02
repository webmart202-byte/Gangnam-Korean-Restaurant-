import React, { useState, useEffect } from 'react';
import { Category, MenuItem, Order, OrderStatus, PortionOption, BannerSettings, DEFAULT_BANNER_SETTINGS, BankAccountSettings, DEFAULT_BANK_SETTINGS } from '../types';
import {
  Utensils,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  RefreshCw,
  LogOut,
  ShoppingBag,
  ListFilter,
  Layers,
  Search,
  Check,
  X,
  Clock,
  MapPin,
  Calendar,
  AlertCircle,
  Eye,
  EyeOff,
  Layout,
  Save,
  RotateCcw,
  CreditCard,
  Building
} from 'lucide-react';

interface AdminPanelProps {
  token: string;
  onLogout: () => void;
  onRefreshData: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ token, onLogout, onRefreshData }) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'menu' | 'categories' | 'banners' | 'bank'>('orders');
  
  // Data State
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [bannerSettings, setBannerSettings] = useState<BannerSettings>(DEFAULT_BANNER_SETTINGS);
  const [bankSettings, setBankSettings] = useState<BankAccountSettings>(DEFAULT_BANK_SETTINGS);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSavingBanner, setIsSavingBanner] = useState<boolean>(false);
  const [bannerSuccessMsg, setBannerSuccessMsg] = useState<string>('');
  const [isSavingBank, setIsSavingBank] = useState<boolean>(false);
  const [bankSuccessMsg, setBankSuccessMsg] = useState<string>('');

  // Filters for Orders
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [orderTypeFilter, setOrderTypeFilter] = useState<string>('all');

  // Modal / Form state for Menu CRUD
  const [isMenuModalOpen, setIsMenuModalOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  
  // Menu Form Inputs
  const [itemName, setItemName] = useState('');
  const [itemNameKr, setItemNameKr] = useState('');
  const [itemNameEn, setItemNameEn] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemPrice, setItemPrice] = useState<number>(0);
  const [itemCategory, setItemCategory] = useState('');
  const [itemImage, setItemImage] = useState('');
  const [itemSpicy, setItemSpicy] = useState(false);
  const [itemPopular, setItemPopular] = useState(false);
  const [itemPortions, setItemPortions] = useState<PortionOption[]>([]);
  const [itemAvailable, setItemAvailable] = useState<boolean>(true);

  // Category Modal State
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [newCatName, setNewCatName] = useState('');
  const [newCatNameKr, setNewCatNameKr] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setIsLoading(true);
    try {
      const [ordRes, menuRes, catRes, bannerRes, bankRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/menu'),
        fetch('/api/categories'),
        fetch('/api/banner-settings'),
        fetch('/api/bank-settings'),
      ]);

      if (ordRes.ok) setOrders(await ordRes.json());
      if (menuRes.ok) setMenuItems(await menuRes.json());
      if (catRes.ok) setCategories(await catRes.json());
      if (bannerRes.ok) setBannerSettings(await bannerRes.json());
      if (bankRes.ok) setBankSettings(await bankRes.json());
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveBannerSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingBanner(true);
    setBannerSuccessMsg('');
    try {
      const res = await fetch('/api/banner-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bannerSettings),
      });
      if (res.ok) {
        const updated = await res.json();
        setBannerSettings(updated);
        setBannerSuccessMsg('Баннер болон бичвэрийн мэдээлэл амжилттай хадгалагдлаа!');
        onRefreshData();
        setTimeout(() => setBannerSuccessMsg(''), 4000);
      }
    } catch (err) {
      console.error('Error saving banner settings:', err);
    } finally {
      setIsSavingBanner(false);
    }
  };

  const handleSaveBankSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingBank(true);
    setBankSuccessMsg('');
    try {
      const res = await fetch('/api/bank-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bankSettings),
      });
      if (res.ok) {
        const updated = await res.json();
        setBankSettings(updated);
        setBankSuccessMsg('Банкны дансны мэдээлэл амжилттай хадгалагдлаа!');
        onRefreshData();
        setTimeout(() => setBankSuccessMsg(''), 4000);
      }
    } catch (err) {
      console.error('Error saving bank settings:', err);
    } finally {
      setIsSavingBank(false);
    }
  };

  // Order Status Update
  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      }
    } catch (err) {
      console.error('Error updating order status:', err);
    }
  };

  // Order Payment Status Toggle
  const handleTogglePaymentStatus = async (orderId: string, current: 'paid' | 'unpaid') => {
    const nextStatus = current === 'paid' ? 'unpaid' : 'paid';
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentStatus: nextStatus }),
      });
      if (res.ok) {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, paymentStatus: nextStatus } : o)));
      }
    } catch (err) {
      console.error('Error updating payment status:', err);
    }
  };

  // Menu Item Save (Create or Update)
  const handleSaveMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: itemName,
      nameKr: itemNameKr,
      nameEn: itemNameEn,
      description: itemDesc,
      price: itemPrice,
      categorySlug: itemCategory || (categories[0]?.slug || 'main'),
      image: itemImage || 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
      isSpicy: itemSpicy,
      isPopular: itemPopular,
      portions: itemPortions,
      isAvailable: itemAvailable,
    };

    try {
      if (editingItem) {
        const res = await fetch(`/api/menu/${editingItem.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const updated = await res.json();
          setMenuItems((prev) => prev.map((m) => (m.id === editingItem.id ? updated : m)));
        }
      } else {
        const res = await fetch('/api/menu', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const created = await res.json();
          setMenuItems((prev) => [...prev, created]);
        }
      }

      setIsMenuModalOpen(false);
      resetMenuForm();
      onRefreshData();
    } catch (err) {
      console.error('Error saving menu item:', err);
    }
  };

  // Delete Menu Item
  const handleDeleteMenuItem = async (id: string) => {
    if (!window.confirm('Энэ хоолыг цэснээс устгахдаа итгэлтэй байна уу?')) return;
    try {
      const res = await fetch(`/api/menu/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setMenuItems((prev) => prev.filter((m) => m.id !== id));
        onRefreshData();
      }
    } catch (err) {
      console.error('Error deleting menu item:', err);
    }
  };

  // Toggle Item Availability / Visibility on Customer Page
  const handleToggleAvailability = async (item: MenuItem) => {
    const nextVal = !item.isAvailable;
    try {
      const res = await fetch(`/api/menu/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable: nextVal }),
      });
      if (res.ok) {
        setMenuItems((prev) => prev.map((m) => (m.id === item.id ? { ...m, isAvailable: nextVal } : m)));
        onRefreshData();
      }
    } catch (err) {
      console.error('Error toggling availability:', err);
    }
  };

  // Open Create Category Modal
  const openCreateCatModal = () => {
    setEditingCategory(null);
    setNewCatName('');
    setNewCatNameKr('');
    setNewCatSlug('');
    setIsCatModalOpen(true);
  };

  // Open Edit Category Modal
  const openEditCatModal = (cat: Category) => {
    setEditingCategory(cat);
    setNewCatName(cat.name);
    setNewCatNameKr(cat.nameKr || '');
    setNewCatSlug(cat.slug);
    setIsCatModalOpen(true);
  };

  // Save Category (Create or Edit)
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName || !newCatSlug) return;

    try {
      if (editingCategory) {
        const res = await fetch(`/api/categories/${editingCategory.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: newCatName, nameKr: newCatNameKr, slug: newCatSlug }),
        });
        if (res.ok) {
          const updated = await res.json();
          setCategories((prev) => prev.map((c) => (c.id === editingCategory.id ? updated : c)));
          setIsCatModalOpen(false);
          onRefreshData();
        }
      } else {
        const res = await fetch('/api/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: newCatName, nameKr: newCatNameKr, slug: newCatSlug }),
        });
        if (res.ok) {
          const created = await res.json();
          setCategories((prev) => [...prev, created]);
          setIsCatModalOpen(false);
          onRefreshData();
        }
      }
    } catch (err) {
      console.error('Error saving category:', err);
    }
  };

  // Delete Category
  const handleDeleteCategory = async (catId: string, catName: string) => {
    if (!window.confirm(`"${catName}" ангилалыг устгахдаа итгэлтэй байна уу?`)) return;
    try {
      const res = await fetch(`/api/categories/${catId}`, { method: 'DELETE' });
      if (res.ok) {
        setCategories((prev) => prev.filter((c) => c.id !== catId));
        onRefreshData();
      }
    } catch (err) {
      console.error('Error deleting category:', err);
    }
  };

  // Reset to Default Menu
  const handleResetMenu = async () => {
    if (!window.confirm('Бүх цэсийг анхны хэвэнд нь оруулж сэргээх үү?')) return;
    try {
      const res = await fetch('/api/admin/reset-menu', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setMenuItems(data.menuItems);
        setCategories(data.categories);
        onRefreshData();
        alert('Цэс амжилттай анхны байдалд сэргээгдлээ!');
      }
    } catch (err) {
      console.error('Error resetting menu:', err);
    }
  };

  const openEditMenuModal = (item: MenuItem) => {
    setEditingItem(item);
    setItemName(item.name);
    setItemNameKr(item.nameKr || '');
    setItemNameEn(item.nameEn || '');
    setItemDesc(item.description || '');
    setItemPrice(item.price);
    setItemCategory(item.categorySlug);
    setItemImage(item.image);
    setItemSpicy(!!item.isSpicy);
    setItemPopular(!!item.isPopular);
    setItemPortions(item.portions || []);
    setItemAvailable(item.isAvailable !== false);
    setIsMenuModalOpen(true);
  };

  const resetMenuForm = () => {
    setEditingItem(null);
    setItemName('');
    setItemNameKr('');
    setItemNameEn('');
    setItemDesc('');
    setItemPrice(0);
    setItemCategory(categories[0]?.slug || 'main');
    setItemImage('');
    setItemSpicy(false);
    setItemPopular(false);
    setItemPortions([]);
    setItemAvailable(true);
  };

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('mn-MN').format(amount) + '₮';
  };

  const filteredOrders = orders.filter((o) => {
    if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
    if (orderTypeFilter !== 'all' && o.orderType !== orderTypeFilter) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#090604] text-amber-100 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Admin Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-2xl bg-[#120b08] border border-amber-500/30">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-brand font-bold text-2xl text-gold-gradient">
                GANGNAM ADMIN
              </span>
              <span className="text-xs bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded font-mono">
                Control Panel
              </span>
            </div>
            <p className="text-xs text-amber-200/50 mt-1">
              Дархан хот • Gangnam Korean Restaurant захиалга ба цэс удирдлага
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchAdminData}
              className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 transition-all text-xs font-bold flex items-center gap-1.5"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Шинэчлэх</span>
            </button>

            <button
              onClick={handleResetMenu}
              className="px-3 py-2.5 rounded-xl bg-amber-950/60 border border-amber-500/30 text-amber-200 hover:text-amber-100 transition-all text-xs font-bold"
            >
              Анхны цэс сэргээх
            </button>

            <button
              onClick={onLogout}
              className="p-2.5 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 hover:bg-red-900/60 transition-all text-xs font-bold flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              <span>Гарах</span>
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-amber-500/20 gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-5 py-3 rounded-t-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === 'orders'
                ? 'bg-[#120b08] text-amber-400 border-t border-x border-amber-500/30'
                : 'text-amber-200/50 hover:text-amber-200'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Захиалгууд ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('menu')}
            className={`px-5 py-3 rounded-t-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === 'menu'
                ? 'bg-[#120b08] text-amber-400 border-t border-x border-amber-500/30'
                : 'text-amber-200/50 hover:text-amber-200'
            }`}
          >
            <Utensils className="w-4 h-4" />
            <span>Цэс удирдлага ({menuItems.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`px-5 py-3 rounded-t-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === 'categories'
                ? 'bg-[#120b08] text-amber-400 border-t border-x border-amber-500/30'
                : 'text-amber-200/50 hover:text-amber-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Ангилалууд ({categories.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('banners')}
            className={`px-5 py-3 rounded-t-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === 'banners'
                ? 'bg-[#120b08] text-amber-400 border-t border-x border-amber-500/30'
                : 'text-amber-200/50 hover:text-amber-200'
            }`}
          >
            <Layout className="w-4 h-4" />
            <span>Баннер & Бичвэр засах</span>
          </button>

          <button
            onClick={() => setActiveTab('bank')}
            className={`px-5 py-3 rounded-t-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === 'bank'
                ? 'bg-[#120b08] text-amber-400 border-t border-x border-amber-500/30'
                : 'text-amber-200/50 hover:text-amber-200'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>Дансны мэдээлэл</span>
          </button>
        </div>

        {/* TAB 1: ORDERS MANAGEMENT */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            
            {/* Order Filters */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#120b08] border border-amber-500/20 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-amber-200/60 font-medium">Төрөл:</span>
                <select
                  value={orderTypeFilter}
                  onChange={(e) => setOrderTypeFilter(e.target.value)}
                  className="bg-[#0c0806] border border-amber-500/30 rounded-lg p-2 text-amber-100 focus:outline-none"
                >
                  <option value="all">Бүх төрөл</option>
                  <option value="table_reservation">Ширээ захиалга</option>
                  <option value="delivery">Хүргэлтийн захиалга</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-amber-200/60 font-medium">Төлөв:</span>
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="bg-[#0c0806] border border-amber-500/30 rounded-lg p-2 text-amber-100 focus:outline-none"
                >
                  <option value="all">Бүх төлөв</option>
                  <option value="pending">Хүлээгдэж буй (Pending)</option>
                  <option value="confirmed">Баталгаажсан (Confirmed)</option>
                  <option value="preparing">Бэлтгэж буй (Preparing)</option>
                  <option value="completed">Биелсэн (Completed)</option>
                  <option value="cancelled">Цуцлагдсан (Cancelled)</option>
                </select>
              </div>
            </div>

            {/* Orders List */}
            {filteredOrders.length === 0 ? (
              <div className="text-center py-16 rounded-xl bg-[#120b08] border border-amber-500/20 text-amber-200/40">
                Захиалга одоогоор байхгүй байна.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-5 rounded-xl bg-[#120b08] border border-amber-500/20 space-y-4"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-amber-500/15 pb-3">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-bold text-lg text-amber-400">
                            {ord.orderNumber}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                            ord.orderType === 'table_reservation'
                              ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          }`}>
                            {ord.orderType === 'table_reservation' ? 'Ширээ захиалга' : 'Хүргэлт'}
                          </span>
                        </div>
                        <p className="text-xs text-amber-200/60 mt-0.5">
                          Захиалагч: <strong className="text-amber-200">{ord.customerName}</strong> ({ord.customerPhone}) • {new Date(ord.createdAt).toLocaleString('mn-MN')}
                        </p>
                      </div>

                      {/* Status Selector & Payment */}
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          onClick={() => handleTogglePaymentStatus(ord.id, ord.paymentStatus)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                            ord.paymentStatus === 'paid'
                              ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
                              : 'bg-red-950/60 text-red-300 border-red-500/40'
                          }`}
                        >
                          {ord.paymentStatus === 'paid' ? '✓ Төлбөр Төлөгдсөн' : '✗ Төлөгдөөгүй'}
                        </button>

                        <select
                          value={ord.status}
                          onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value as OrderStatus)}
                          className="bg-[#0c0806] border border-amber-500/40 rounded-lg px-3 py-1.5 text-xs text-amber-200 font-bold focus:outline-none"
                        >
                          <option value="pending">Хүлээгдэж буй</option>
                          <option value="confirmed">Баталгаажсан</option>
                          <option value="preparing">Бэлтгэж байна</option>
                          <option value="completed">Биелсэн</option>
                          <option value="cancelled">Цуцлагдсан</option>
                        </select>
                      </div>
                    </div>

                    {/* Order Meta details */}
                    {ord.tableDetails && (
                      <div className="p-3 rounded-lg bg-[#180f0b] text-xs text-amber-200/80 flex flex-wrap gap-4">
                        <span><strong>Өдөр:</strong> {ord.tableDetails.date}</span>
                        <span><strong>Цаг:</strong> {ord.tableDetails.time}</span>
                        <span><strong>Зочид:</strong> {ord.tableDetails.guests} хүний</span>
                        <span><strong>Төлбөрийн нөхцөл:</strong> {ord.tableDetails.payAfterService ? 'Үйлчилгээний дараа төлнө' : 'Онлайн'}</span>
                      </div>
                    )}

                    {ord.deliveryDetails && (
                      <div className="p-3 rounded-lg bg-[#180f0b] text-xs text-amber-200/80">
                        <strong>Хүргэх хаяг:</strong> {ord.deliveryDetails.address}
                      </div>
                    )}

                    {/* Items table */}
                    <div className="text-xs space-y-1">
                      <span className="font-bold text-amber-300 block mb-1">Захиалсан хоолнууд:</span>
                      {ord.items.map((it) => (
                        <div key={it.id} className="flex justify-between py-1 border-b border-amber-500/10">
                          <span>
                            {it.menuItem.name} {it.selectedPortion ? `(${it.selectedPortion.label})` : ''} x{it.quantity}
                          </span>
                          <span className="font-mono text-amber-300">{formatPrice(it.selectedPrice * it.quantity)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="text-right pt-2 font-bold text-sm text-gold-gradient">
                      Нийт дүн: {formatPrice(ord.totalAmount)}
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        )}

        {/* TAB 2: MENU CRUD MANAGEMENT */}
        {activeTab === 'menu' && (
          <div className="space-y-4">
            
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-serif font-bold text-lg text-amber-200">Хоолны Цэс</h3>
                <p className="text-xs text-amber-200/50">Хоолны мэдээлэл засах, устгах болон хэрэглэгчийн хуудсанд харуулах/нуух</p>
              </div>
              <button
                onClick={() => {
                  resetMenuForm();
                  setIsMenuModalOpen(true);
                }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gold-gradient text-amber-950 font-bold text-xs shadow-lg hover:brightness-110 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Шинэ хоол нэмэх</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {menuItems.map((item) => (
                <div
                  key={item.id}
                  className={`p-4 rounded-xl bg-[#120b08] border flex flex-col justify-between space-y-3 transition-all ${
                    item.isAvailable === false
                      ? 'border-red-500/30 opacity-75 bg-[#0f0907]'
                      : 'border-amber-500/20'
                  }`}
                >
                  <div className="flex gap-3">
                    <div className="relative shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className={`w-20 h-20 rounded-lg object-cover border ${
                          item.isAvailable === false ? 'border-red-500/30 grayscale-[30%]' : 'border-amber-500/20'
                        }`}
                      />
                      {item.isAvailable === false && (
                        <span className="absolute inset-0 bg-black/60 rounded-lg flex items-center justify-center text-[10px] font-bold text-red-300">
                          Нуугдсан
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] text-amber-400 font-bold">#{item.itemNumber}</span>
                      <h4 className="font-serif font-bold text-sm text-amber-100 truncate">{item.name}</h4>
                      <p className="text-[11px] text-amber-200/50 font-serif italic">{item.nameKr}</p>
                      <p className="text-xs font-bold text-gold-gradient mt-1">{formatPrice(item.price)}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-amber-500/10 flex items-center justify-between text-xs gap-2">
                    <button
                      onClick={() => handleToggleAvailability(item)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-all flex items-center gap-1.5 ${
                        item.isAvailable !== false
                          ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40 hover:bg-emerald-900/60'
                          : 'bg-red-950/50 text-red-300 border-red-500/40 hover:bg-red-900/50'
                      }`}
                      title={item.isAvailable !== false ? 'Хэрэглэгчдэд харагдаж байна (Дарж нуух)' : 'Цэснээс нуугдсан (Дарж харуулах)'}
                    >
                      {item.isAvailable !== false ? (
                        <>
                          <Eye className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Цэсэнд харагдана</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5 text-red-400" />
                          <span>Цэснээс нуугдсан</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => openEditMenuModal(item)}
                        className="p-1.5 rounded-lg bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 transition-colors"
                        title="Засах"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteMenuItem(item.id)}
                        className="p-1.5 rounded-lg bg-red-950/60 text-red-400 hover:bg-red-900/60 transition-colors"
                        title="Устгах"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* TAB 3: CATEGORIES MANAGEMENT */}
        {activeTab === 'categories' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-serif font-bold text-lg text-amber-200">Цэсийн Ангилалууд</h3>
                <p className="text-xs text-amber-200/50">Ангилал шинээр нэмэх, засах болон устгах</p>
              </div>
              <button
                onClick={openCreateCatModal}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gold-gradient text-amber-950 font-bold text-xs shadow-lg hover:brightness-110 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Шинэ ангилал нэмэх</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((cat) => {
                const itemCount = menuItems.filter((m) => m.categorySlug === cat.slug).length;
                return (
                  <div
                    key={cat.id}
                    className="p-4 rounded-xl bg-[#120b08] border border-amber-500/20 flex items-center justify-between gap-3 shadow-md hover:border-amber-500/40 transition-all"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm text-amber-100 truncate">{cat.name}</h4>
                        <span className="text-[10px] bg-amber-500/10 text-amber-300 border border-amber-500/20 px-1.5 py-0.2 rounded font-mono">
                          {itemCount} хоол
                        </span>
                      </div>
                      {cat.nameKr && <p className="text-xs text-amber-200/50 font-serif italic mt-0.5">{cat.nameKr}</p>}
                      <span className="text-[10px] text-amber-400/60 font-mono block mt-1">slug: {cat.slug}</span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => openEditCatModal(cat)}
                        className="p-2 rounded-lg bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 transition-colors"
                        title="Ангилал засах"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(cat.id, cat.name)}
                        className="p-2 rounded-lg bg-red-950/60 text-red-400 hover:bg-red-900/60 transition-colors"
                        title="Ангилал устгах"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: BANNERS & TEXT MANAGEMENT */}
        {activeTab === 'banners' && (
          <form onSubmit={handleSaveBannerSettings} className="space-y-6">
            
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-amber-500/20 pb-4">
              <div>
                <h3 className="font-serif font-bold text-xl text-amber-200">Нүүр хуудасны бичвэр & Баннер удирдлага</h3>
                <p className="text-xs text-amber-200/50 mt-1">
                  Сайтын нүүр хэсэг, Бидний тухай болон Статистик үзүүлэлтүүдийн бүх текстийг засаж өөрчлөх
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Бүх бичвэрийг анхны хэлбэрт нь оруулж сэргээх үү?')) {
                      setBannerSettings(DEFAULT_BANNER_SETTINGS);
                    }
                  }}
                  className="px-3 py-2 rounded-xl bg-neutral-800 text-neutral-300 hover:bg-neutral-700 text-xs font-bold flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Анхны утгаар сэргээх</span>
                </button>
                <button
                  type="submit"
                  disabled={isSavingBanner}
                  className="px-5 py-2.5 rounded-xl bg-gold-gradient text-amber-950 font-bold text-xs shadow-lg hover:brightness-110 flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSavingBanner ? 'Хадгалж байна...' : 'Өөрчлөлтийг хадгалах'}</span>
                </button>
              </div>
            </div>

            {bannerSuccessMsg && (
              <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-xs font-bold flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>{bannerSuccessMsg}</span>
              </div>
            )}

            {/* 1. HERO BANNER SECTION */}
            <div className="p-5 rounded-2xl bg-[#120b08] border border-amber-500/20 space-y-4">
              <h4 className="font-serif font-bold text-base text-amber-300 border-b border-amber-500/10 pb-2 flex items-center gap-2">
                <Layout className="w-4 h-4 text-amber-400" />
                <span>1. Нүүр хэсгийн Баннер (Hero Section)</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block mb-1 text-amber-200/70 font-semibold">Дээд тэмдэглэгээ (Eyebrow Badge):</label>
                  <input
                    type="text"
                    value={bannerSettings.heroEyebrow}
                    onChange={(e) => setBannerSettings({ ...bannerSettings, heroEyebrow: e.target.value })}
                    className="w-full bg-[#180f0b] border border-amber-500/30 rounded-lg p-2.5 text-amber-100 focus:outline-none focus:border-amber-400"
                    placeholder="Luxury Dining Experience"
                  />
                </div>

                <div>
                  <label className="block mb-1 text-amber-200/70 font-semibold">Дэд гарчиг (Солонгос / Англи):</label>
                  <input
                    type="text"
                    value={bannerSettings.heroTitleSub}
                    onChange={(e) => setBannerSettings({ ...bannerSettings, heroTitleSub: e.target.value })}
                    className="w-full bg-[#180f0b] border border-amber-500/30 rounded-lg p-2.5 text-amber-100 focus:outline-none focus:border-amber-400"
                    placeholder="불과 맛이 만나는 곳 • Gangnam Korean BBQ"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block mb-1 text-amber-200/70 font-semibold">Үндсэн Гарчиг (Main Title):</label>
                  <input
                    type="text"
                    value={bannerSettings.heroTitleMain}
                    onChange={(e) => setBannerSettings({ ...bannerSettings, heroTitleMain: e.target.value })}
                    className="w-full bg-[#180f0b] border border-amber-500/30 rounded-lg p-2.5 text-amber-100 font-serif text-sm focus:outline-none focus:border-amber-400"
                    placeholder="Гал ба ширээний уулзах цэг"
                  />
                  <p className="text-[10px] text-amber-200/40 mt-1">Зөвлөмж: Шинэ мөр авахын тулд Enter ашиглаж болно.</p>
                </div>

                <div className="md:col-span-2">
                  <label className="block mb-1 text-amber-200/70 font-semibold">Тайлбар Текст (Hero Description):</label>
                  <textarea
                    rows={3}
                    value={bannerSettings.heroDescription}
                    onChange={(e) => setBannerSettings({ ...bannerSettings, heroDescription: e.target.value })}
                    className="w-full bg-[#180f0b] border border-amber-500/30 rounded-lg p-2.5 text-amber-100 focus:outline-none focus:border-amber-400"
                    placeholder="Дээд зэрэглэлийн Солонгос хоолны соёл..."
                  />
                </div>
              </div>
            </div>

            {/* 2. ABOUT BANNER SECTION */}
            <div className="p-5 rounded-2xl bg-[#120b08] border border-amber-500/20 space-y-4">
              <h4 className="font-serif font-bold text-base text-amber-300 border-b border-amber-500/10 pb-2 flex items-center gap-2">
                <Layout className="w-4 h-4 text-amber-400" />
                <span>2. Бидний Тухай Баннер (About Section)</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block mb-1 text-amber-200/70 font-semibold">Дээд тэмдэглэгээ (Eyebrow):</label>
                  <input
                    type="text"
                    value={bannerSettings.aboutEyebrow}
                    onChange={(e) => setBannerSettings({ ...bannerSettings, aboutEyebrow: e.target.value })}
                    className="w-full bg-[#180f0b] border border-amber-500/30 rounded-lg p-2.5 text-amber-100 focus:outline-none focus:border-amber-400"
                    placeholder="Heritage & Hospitality"
                  />
                </div>

                <div>
                  <label className="block mb-1 text-amber-200/70 font-semibold">Үндсэн Гарчиг (Title):</label>
                  <input
                    type="text"
                    value={bannerSettings.aboutTitle}
                    onChange={(e) => setBannerSettings({ ...bannerSettings, aboutTitle: e.target.value })}
                    className="w-full bg-[#180f0b] border border-amber-500/30 rounded-lg p-2.5 text-amber-100 font-serif focus:outline-none focus:border-amber-400"
                    placeholder="Гал ба Амт Хавсарсан Тансаг Орчин"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block mb-1 text-amber-200/70 font-semibold">1-р цогцолбор мэдээлэл:</label>
                  <textarea
                    rows={3}
                    value={bannerSettings.aboutParagraph1}
                    onChange={(e) => setBannerSettings({ ...bannerSettings, aboutParagraph1: e.target.value })}
                    className="w-full bg-[#180f0b] border border-amber-500/30 rounded-lg p-2.5 text-amber-100 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block mb-1 text-amber-200/70 font-semibold">2-р цогцолбор мэдээлэл:</label>
                  <textarea
                    rows={3}
                    value={bannerSettings.aboutParagraph2}
                    onChange={(e) => setBannerSettings({ ...bannerSettings, aboutParagraph2: e.target.value })}
                    className="w-full bg-[#180f0b] border border-amber-500/30 rounded-lg p-2.5 text-amber-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </div>

            {/* 3. STATS SECTION */}
            <div className="p-5 rounded-2xl bg-[#120b08] border border-amber-500/20 space-y-4">
              <h4 className="font-serif font-bold text-base text-amber-300 border-b border-amber-500/10 pb-2 flex items-center gap-2">
                <Layout className="w-4 h-4 text-amber-400" />
                <span>3. Статистик / Үзүүлэлтүүд (3 Badges)</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                {/* Stat 1 */}
                <div className="p-3 bg-[#180f0b] border border-amber-500/20 rounded-xl space-y-2">
                  <span className="font-bold text-amber-400 block">1-р Үзүүлэлт</span>
                  <div>
                    <label className="block mb-1 text-amber-200/60 text-[11px]">Тоо / Утга:</label>
                    <input
                      type="text"
                      value={bannerSettings.stat1Value}
                      onChange={(e) => setBannerSettings({ ...bannerSettings, stat1Value: e.target.value })}
                      className="w-full bg-[#120b08] border border-amber-500/30 rounded p-2 text-amber-100 font-serif font-bold"
                      placeholder="100%"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-amber-200/60 text-[11px]">Шошго / Нэр:</label>
                    <input
                      type="text"
                      value={bannerSettings.stat1Label}
                      onChange={(e) => setBannerSettings({ ...bannerSettings, stat1Label: e.target.value })}
                      className="w-full bg-[#120b08] border border-amber-500/30 rounded p-2 text-amber-100"
                      placeholder="Уламжлалт Орц"
                    />
                  </div>
                </div>

                {/* Stat 2 */}
                <div className="p-3 bg-[#180f0b] border border-amber-500/20 rounded-xl space-y-2">
                  <span className="font-bold text-amber-400 block">2-р Үзүүлэлт</span>
                  <div>
                    <label className="block mb-1 text-amber-200/60 text-[11px]">Тоо / Утга:</label>
                    <input
                      type="text"
                      value={bannerSettings.stat2Value}
                      onChange={(e) => setBannerSettings({ ...bannerSettings, stat2Value: e.target.value })}
                      className="w-full bg-[#120b08] border border-amber-500/30 rounded p-2 text-amber-100 font-serif font-bold"
                      placeholder="35+"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-amber-200/60 text-[11px]">Шошго / Нэр:</label>
                    <input
                      type="text"
                      value={bannerSettings.stat2Label}
                      onChange={(e) => setBannerSettings({ ...bannerSettings, stat2Label: e.target.value })}
                      className="w-full bg-[#120b08] border border-amber-500/30 rounded p-2 text-amber-100"
                      placeholder="Амтат Хоол"
                    />
                  </div>
                </div>

                {/* Stat 3 */}
                <div className="p-3 bg-[#180f0b] border border-amber-500/20 rounded-xl space-y-2">
                  <span className="font-bold text-amber-400 block">3-р Үзүүлэлт</span>
                  <div>
                    <label className="block mb-1 text-amber-200/60 text-[11px]">Тоо / Утга:</label>
                    <input
                      type="text"
                      value={bannerSettings.stat3Value}
                      onChange={(e) => setBannerSettings({ ...bannerSettings, stat3Value: e.target.value })}
                      className="w-full bg-[#120b08] border border-amber-500/30 rounded p-2 text-amber-100 font-serif font-bold"
                      placeholder="VIP"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-amber-200/60 text-[11px]">Шошго / Нэр:</label>
                    <input
                      type="text"
                      value={bannerSettings.stat3Label}
                      onChange={(e) => setBannerSettings({ ...bannerSettings, stat3Label: e.target.value })}
                      className="w-full bg-[#120b08] border border-amber-500/30 rounded p-2 text-amber-100"
                      placeholder="Ширээ Захиалга"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isSavingBanner}
                className="px-8 py-3 rounded-xl bg-gold-gradient text-amber-950 font-bold text-sm shadow-xl hover:brightness-110 transition-all flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{isSavingBanner ? 'Хадгалж байна...' : 'Өөрчлөлтийг хадгалах'}</span>
              </button>
            </div>

          </form>
        )}

        {/* TAB 5: BANK ACCOUNT & PAYMENT SYSTEM SETTINGS */}
        {activeTab === 'bank' && (
          <form onSubmit={handleSaveBankSettings} className="space-y-6">
            
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-amber-500/20 pb-4">
              <div>
                <h3 className="font-serif font-bold text-xl text-amber-200">Төлбөрийн системийн Банкны данс засах</h3>
                <p className="text-xs text-amber-200/50 mt-1">
                  Захиалгын систем дэх банкны шилжүүлэг болон QPay төлбөр тооцооны дансны мэдээллийг өөрчлөх
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Банкны дансны мэдээллийг анхны хэлбэрт нь оруулж сэргээх үү?')) {
                      setBankSettings(DEFAULT_BANK_SETTINGS);
                    }
                  }}
                  className="px-3 py-2 rounded-xl bg-neutral-800 text-neutral-300 hover:bg-neutral-700 text-xs font-bold flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Анхны утгаар сэргээх</span>
                </button>
                <button
                  type="submit"
                  disabled={isSavingBank}
                  className="px-5 py-2.5 rounded-xl bg-gold-gradient text-amber-950 font-bold text-xs shadow-lg hover:brightness-110 flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSavingBank ? 'Хадгалж байна...' : 'Өөрчлөлтийг хадгалах'}</span>
                </button>
              </div>
            </div>

            {bankSuccessMsg && (
              <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-xs font-bold flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>{bankSuccessMsg}</span>
              </div>
            )}

            {/* BANK DETAILS INPUTS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Form Controls */}
              <div className="p-5 rounded-2xl bg-[#120b08] border border-amber-500/20 space-y-4">
                <h4 className="font-serif font-bold text-base text-amber-300 border-b border-amber-500/10 pb-2 flex items-center gap-2">
                  <Building className="w-4 h-4 text-amber-400" />
                  <span>Банкны реквизитийн мэдээлэл</span>
                </h4>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block mb-1 text-amber-200/80 font-semibold">Банкны нэр (Bank Name):</label>
                    <input
                      type="text"
                      required
                      value={bankSettings.bankName}
                      onChange={(e) => setBankSettings({ ...bankSettings, bankName: e.target.value })}
                      className="w-full bg-[#180f0b] border border-amber-500/30 rounded-lg p-2.5 text-amber-100 font-medium focus:outline-none focus:border-amber-400"
                      placeholder="Жишээ: Хаан Банк (Khan Bank), Голомт Банк..."
                    />
                  </div>

                  <div>
                    <label className="block mb-1 text-amber-200/80 font-semibold">Дансны дугаар (Account Number):</label>
                    <input
                      type="text"
                      required
                      value={bankSettings.accountNumber}
                      onChange={(e) => setBankSettings({ ...bankSettings, accountNumber: e.target.value })}
                      className="w-full bg-[#180f0b] border border-amber-500/30 rounded-lg p-2.5 text-amber-100 font-mono font-bold text-sm focus:outline-none focus:border-amber-400"
                      placeholder="Жишээ: 5012 9990 6015"
                    />
                  </div>

                  <div>
                    <label className="block mb-1 text-amber-200/80 font-semibold">Хүлээн авагчийн нэр / Дансны эзэмшигч (Account Holder):</label>
                    <input
                      type="text"
                      required
                      value={bankSettings.accountHolder}
                      onChange={(e) => setBankSettings({ ...bankSettings, accountHolder: e.target.value })}
                      className="w-full bg-[#180f0b] border border-amber-500/30 rounded-lg p-2.5 text-amber-100 font-medium focus:outline-none focus:border-amber-400"
                      placeholder="Жишээ: Ганнам Ресторан ХХК"
                    />
                  </div>

                  <div>
                    <label className="block mb-1 text-amber-200/80 font-semibold">QPay QR доорх шошго / Текст:</label>
                    <input
                      type="text"
                      value={bankSettings.qpayQrText}
                      onChange={(e) => setBankSettings({ ...bankSettings, qpayQrText: e.target.value })}
                      className="w-full bg-[#180f0b] border border-amber-500/30 rounded-lg p-2.5 text-amber-100 focus:outline-none focus:border-amber-400"
                      placeholder="Жишээ: QPay • Gangnam"
                    />
                  </div>

                  <div>
                    <label className="block mb-1 text-amber-200/80 font-semibold">Шилжүүлгийн утгын санамж заавар (Transfer Memo Instruction):</label>
                    <textarea
                      rows={3}
                      value={bankSettings.transferMemoInstruction}
                      onChange={(e) => setBankSettings({ ...bankSettings, transferMemoInstruction: e.target.value })}
                      className="w-full bg-[#180f0b] border border-amber-500/30 rounded-lg p-2.5 text-amber-100 focus:outline-none focus:border-amber-400 leading-relaxed"
                      placeholder="Гүйлгээний утга дээр заавал өөрийн УТАСНЫ ДУГААР-аа бичнэ үү!"
                    />
                  </div>
                </div>
              </div>

              {/* Real-time Preview */}
              <div className="p-5 rounded-2xl bg-[#120b08] border border-amber-500/20 space-y-4">
                <h4 className="font-serif font-bold text-base text-amber-300 border-b border-amber-500/10 pb-2 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-amber-400" />
                  <span>Харилцагчдад харагдах байдал (Live Preview)</span>
                </h4>

                <div className="p-4 rounded-xl bg-[#0C0A09] border border-amber-500/30 text-xs space-y-4">
                  <div className="text-[#C5A059] font-bold text-xs uppercase tracking-wider flex items-center gap-2">
                    <Building className="w-4 h-4" />
                    <span>Банкны дансаар шилжүүлэх хэсэг:</span>
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#141210] border border-white/10 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-white/50">Банкны нэр:</span>
                      <span className="font-bold text-white">{bankSettings.bankName || 'Хаан Банк'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white/50">Дансны дугаар:</span>
                      <span className="font-mono font-bold text-[#C5A059] text-base">{bankSettings.accountNumber || '5012 9990 6015'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white/50">Хүлээн авагч:</span>
                      <span className="font-medium text-white">{bankSettings.accountHolder || 'Ганнам Ресторан ХХК'}</span>
                    </div>

                    <div className="p-3 rounded-md bg-[#C5A059]/15 border border-[#C5A059]/40 text-[#C5A059] font-semibold flex items-start gap-2 mt-2">
                      <AlertCircle className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                      <div>
                        <span className="block text-white font-bold">Шилжүүлгийн утга (Memo):</span>
                        <span className="text-amber-100/90">{bankSettings.transferMemoInstruction || 'Гүйлгээний утга дээр заавал өөрийн УТАСНЫ ДУГААР-аа бичнэ үү!'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <span className="text-amber-200/60 font-semibold block mb-2">QPay QR Хэсэг дэх шошго:</span>
                    <div className="p-3 rounded-lg bg-[#141210] border border-white/10 flex items-center gap-3">
                      <div className="w-10 h-10 bg-white p-1 rounded flex items-center justify-center text-black">
                        <CreditCard className="w-6 h-6 text-[#C5A059]" />
                      </div>
                      <div>
                        <span className="text-white font-bold block">{bankSettings.qpayQrText || 'QPay • Gangnam'}</span>
                        <span className="text-[10px] text-white/50">{bankSettings.bankName}-ны холболт</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isSavingBank}
                className="px-8 py-3 rounded-xl bg-gold-gradient text-amber-950 font-bold text-sm shadow-xl hover:brightness-110 transition-all flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{isSavingBank ? 'Хадгалж байна...' : 'Өөрчлөлтийг хадгалах'}</span>
              </button>
            </div>

          </form>
        )}

      </div>

      {/* MENU MODAL (CREATE / EDIT) */}
      {isMenuModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-[#120b08] border border-amber-500/40 rounded-2xl shadow-2xl p-6 text-amber-100 space-y-4">
            <div className="flex justify-between items-center border-b border-amber-500/20 pb-3">
              <h3 className="font-serif font-bold text-lg text-amber-100">
                {editingItem ? 'Хоолны мэдээлэл засах' : 'Шинэ хоол цэсэнд нэмэх'}
              </h3>
              <button onClick={() => setIsMenuModalOpen(false)} className="text-amber-200/60 hover:text-amber-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMenuItem} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-amber-200/70 mb-1">Монгол Нэр:</label>
                  <input
                    type="text"
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    placeholder="Самгёбсаль"
                    className="w-full bg-[#180f0b] border border-amber-500/30 rounded p-2 text-amber-100"
                    required
                  />
                </div>
                <div>
                  <label className="block text-amber-200/70 mb-1">Солонгос Нэр:</label>
                  <input
                    type="text"
                    value={itemNameKr}
                    onChange={(e) => setItemNameKr(e.target.value)}
                    placeholder="삼겹살"
                    className="w-full bg-[#180f0b] border border-amber-500/30 rounded p-2 text-amber-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-amber-200/70 mb-1">Англи Нэр:</label>
                  <input
                    type="text"
                    value={itemNameEn}
                    onChange={(e) => setItemNameEn(e.target.value)}
                    placeholder="Samgyeopsal"
                    className="w-full bg-[#180f0b] border border-amber-500/30 rounded p-2 text-amber-100"
                  />
                </div>
                <div>
                  <label className="block text-amber-200/70 mb-1">Суурь Үнэ (₮):</label>
                  <input
                    type="number"
                    value={itemPrice}
                    onChange={(e) => setItemPrice(Number(e.target.value))}
                    className="w-full bg-[#180f0b] border border-amber-500/30 rounded p-2 text-amber-100"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-amber-200/70 mb-1">Ангилал:</label>
                <select
                  value={itemCategory}
                  onChange={(e) => setItemCategory(e.target.value)}
                  className="w-full bg-[#180f0b] border border-amber-500/30 rounded p-2 text-amber-100"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name} ({c.slug})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-amber-200/70 mb-1">Тайлбар:</label>
                <textarea
                  rows={2}
                  value={itemDesc}
                  onChange={(e) => setItemDesc(e.target.value)}
                  placeholder="Шинэхэн гахайн мах 400гр..."
                  className="w-full bg-[#180f0b] border border-amber-500/30 rounded p-2 text-amber-100"
                />
              </div>

              <div>
                <label className="block text-amber-200/70 mb-1">Зургийн URL:</label>
                <input
                  type="url"
                  value={itemImage}
                  onChange={(e) => setItemImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-[#180f0b] border border-amber-500/30 rounded p-2 text-amber-100"
                />
              </div>

              <div className="flex flex-wrap gap-4 pt-2 border-t border-amber-500/15">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={itemAvailable}
                    onChange={(e) => setItemAvailable(e.target.checked)}
                    className="text-amber-500 rounded focus:ring-amber-500"
                  />
                  <span className="font-bold text-amber-200 flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Цэсэнд харуулах</span>
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={itemPopular}
                    onChange={(e) => setItemPopular(e.target.checked)}
                    className="text-amber-500 rounded focus:ring-amber-500"
                  />
                  <span>🔥 Эрэлттэй</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={itemSpicy}
                    onChange={(e) => setItemSpicy(e.target.checked)}
                    className="text-amber-500 rounded focus:ring-amber-500"
                  />
                  <span>🌶️ Халуун ногоотой</span>
                </label>
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-amber-500/20">
                <button
                  type="button"
                  onClick={() => setIsMenuModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-neutral-800 text-neutral-300"
                >
                  Цуцлах
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-lg bg-gold-gradient text-amber-950 font-bold hover:brightness-110"
                >
                  Хадгалах
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CATEGORY MODAL */}
      {isCatModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-sm bg-[#120b08] border border-amber-500/40 rounded-2xl p-6 text-amber-100 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-amber-500/20 pb-2">
              <h3 className="font-serif font-bold text-lg text-amber-100">
                {editingCategory ? 'Ангилалын мэдээлэл засах' : 'Шинэ ангилал нэмэх'}
              </h3>
              <button
                type="button"
                onClick={() => setIsCatModalOpen(false)}
                className="p-1 rounded text-amber-200/60 hover:text-amber-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-3 text-xs">
              <div>
                <label className="block mb-1 text-amber-200/70 font-medium">Нэр (Монгол):</label>
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Жишээ: Шарсан мах"
                  className="w-full bg-[#180f0b] border border-amber-500/30 rounded p-2 text-amber-100 focus:outline-none focus:border-amber-400"
                  required
                />
              </div>
              <div>
                <label className="block mb-1 text-amber-200/70 font-medium">Нэр (Солонгос):</label>
                <input
                  type="text"
                  value={newCatNameKr}
                  onChange={(e) => setNewCatNameKr(e.target.value)}
                  placeholder="구이류"
                  className="w-full bg-[#180f0b] border border-amber-500/30 rounded p-2 text-amber-100 focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="block mb-1 text-amber-200/70 font-medium">Slug (Англи):</label>
                <input
                  type="text"
                  value={newCatSlug}
                  onChange={(e) => setNewCatSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                  placeholder="bbq"
                  className="w-full bg-[#180f0b] border border-amber-500/30 rounded p-2 text-amber-100 font-mono focus:outline-none focus:border-amber-400"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-amber-500/20">
                <button
                  type="button"
                  onClick={() => setIsCatModalOpen(false)}
                  className="px-4 py-2 rounded bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                >
                  Цуцлах
                </button>
                <button type="submit" className="px-5 py-2 rounded bg-gold-gradient text-amber-950 font-bold hover:brightness-110">
                  {editingCategory ? 'Хадгалах' : 'Нэмэх'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
