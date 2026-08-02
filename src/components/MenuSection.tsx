import React, { useState, useMemo } from 'react';
import { Category, MenuItem, PortionOption } from '../types';
import { Search, Flame, Sparkles, Plus, Check, Info, Filter } from 'lucide-react';

interface MenuSectionProps {
  categories: Category[];
  menuItems: MenuItem[];
  onAddToCart: (item: MenuItem, selectedPortion?: PortionOption, notes?: string) => void;
}

export const MenuSection: React.FC<MenuSectionProps> = ({ categories, menuItems, onAddToCart }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyPopular, setOnlyPopular] = useState<boolean>(false);
  const [onlySpicy, setOnlySpicy] = useState<boolean>(false);
  const [addedItemIds, setAddedItemIds] = useState<{ [key: string]: boolean }>({});

  // Active portion selections per item ID
  const [selectedPortions, setSelectedPortions] = useState<{ [itemId: string]: PortionOption }>({});

  // Filter logic
  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      // Show/Hide filter: Hide items disabled by Admin
      if (item.isAvailable === false) {
        return false;
      }
      // Category filter
      if (selectedCategory !== 'all' && item.categorySlug !== selectedCategory) {
        return false;
      }
      // Popular filter
      if (onlyPopular && !item.isPopular) {
        return false;
      }
      // Spicy filter
      if (onlySpicy && !item.isSpicy) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchName = item.name.toLowerCase().includes(query);
        const matchKr = item.nameKr?.toLowerCase().includes(query);
        const matchEn = item.nameEn?.toLowerCase().includes(query);
        const matchDesc = item.description?.toLowerCase().includes(query);
        const matchNum = item.itemNumber?.toString() === query;
        if (!matchName && !matchKr && !matchEn && !matchDesc && !matchNum) {
          return false;
        }
      }
      return true;
    });
  }, [menuItems, selectedCategory, searchQuery, onlyPopular, onlySpicy]);

  const handleAdd = (item: MenuItem) => {
    const portion = selectedPortions[item.id] || (item.portions && item.portions.length > 0 ? item.portions[0] : undefined);
    onAddToCart(item, portion);

    setAddedItemIds((prev) => ({ ...prev, [item.id]: true }));
    setTimeout(() => {
      setAddedItemIds((prev) => ({ ...prev, [item.id]: false }));
    }, 1200);
  };

  const handlePortionChange = (itemId: string, portion: PortionOption) => {
    setSelectedPortions((prev) => ({ ...prev, [itemId]: portion }));
  };

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('mn-MN').format(amount) + '₮';
  };

  return (
    <section id="menu-section" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <span className="text-[10px] uppercase tracking-[0.3em] text-[#C5A059] font-sans font-medium block mb-2">
          Authentic Korean Culinary Catalog
        </span>
        <h2 className="text-3xl sm:text-5xl font-serif font-light text-[#F5F2ED] italic">
          Амтат <span className="text-[#C5A059] not-italic font-normal">Зоогийн</span> Цэс
        </h2>
        <div className="w-20 h-[1px] bg-[#C5A059]/40 mx-auto my-4" />
        <p className="text-white/60 text-xs sm:text-sm font-sans font-light max-w-xl mx-auto">
          Самгёбсаль шарсан махнаас эхлээд халуун шөл, пицца болон амтат хөнгөн хоолны өргөн сонголт
        </p>
      </div>

      {/* Search & Filter Controls */}
      <div className="mb-12 space-y-6">
        
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Search Box */}
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C5A059]/70" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Хоолны нэр, дугаар, орцоор хайх..."
              className="w-full bg-[#141210] border border-white/15 rounded-sm pl-11 pr-4 py-3 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#C5A059] transition-all font-sans"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] uppercase tracking-wider text-[#C5A059] hover:text-white"
              >
                Арилгах
              </button>
            )}
          </div>

          {/* Quick Filter Chips */}
          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 no-scrollbar font-sans">
            <button
              onClick={() => setOnlyPopular(!onlyPopular)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-sm text-[10px] uppercase tracking-[0.2em] font-medium border transition-all whitespace-nowrap ${
                onlyPopular
                  ? 'bg-[#C5A059] text-black border-[#C5A059]'
                  : 'bg-[#141210] text-white/70 border-white/15 hover:border-[#C5A059]/40'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Эрэлттэй хоол</span>
            </button>

            <button
              onClick={() => setOnlySpicy(!onlySpicy)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-sm text-[10px] uppercase tracking-[0.2em] font-medium border transition-all whitespace-nowrap ${
                onlySpicy
                  ? 'bg-red-900/60 text-red-200 border-red-500/50'
                  : 'bg-[#141210] text-white/70 border-white/15 hover:border-[#C5A059]/40'
              }`}
            >
              <span>🌶️ Халуун ногоотой</span>
            </button>
          </div>

        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto py-2 no-scrollbar border-b border-white/10 font-sans">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2.5 rounded-sm text-[10px] uppercase tracking-[0.2em] font-bold transition-all whitespace-nowrap ${
              selectedCategory === 'all'
                ? 'bg-[#C5A059] text-black shadow-md'
                : 'bg-[#141210] text-white/70 hover:text-[#C5A059] border border-white/15'
            }`}
          >
            Бүх хоол ({menuItems.filter((i) => i.isAvailable !== false).length})
          </button>

          {categories.map((cat) => {
            const count = menuItems.filter((i) => i.categorySlug === cat.slug && i.isAvailable !== false).length;
            const isActive = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-sm text-[10px] uppercase tracking-[0.2em] font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-[#C5A059] text-black font-bold shadow-md'
                    : 'bg-[#141210] text-white/70 hover:text-[#C5A059] border border-white/15'
                }`}
              >
                <span>{cat.name}</span>
                {cat.nameKr && <span className="opacity-60 text-[9px]">({cat.nameKr})</span>}
                <span className={`text-[9px] px-1.5 py-0.2 rounded ${isActive ? 'bg-black/20 text-black' : 'bg-white/10 text-white/60'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

      </div>

      {/* Food Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-white/10 rounded-lg bg-[#141210]">
          <Info className="w-10 h-10 text-[#C5A059]/50 mx-auto mb-3" />
          <h3 className="text-[#F5F2ED] font-serif text-lg mb-1">Хоол олдсонгүй</h3>
          <p className="text-white/50 text-xs font-sans">Хайлтын үг эсвэл шүүлтүүрээ өөрчилнө үү.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredItems.map((item) => {
            const currentPortion = selectedPortions[item.id] || (item.portions && item.portions.length > 0 ? item.portions[0] : undefined);
            const displayPrice = currentPortion ? currentPortion.price : item.price;
            const isJustAdded = addedItemIds[item.id];

            return (
              <div
                key={item.id}
                className="group bg-[#141210] rounded-lg border border-white/10 hover:border-[#C5A059]/50 overflow-hidden transition-all duration-300 flex flex-col justify-between hover:shadow-2xl"
              >
                {/* Image Container */}
                <div className="relative h-56 overflow-hidden bg-[#0C0A09]">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141210] via-transparent to-transparent opacity-90" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10 font-sans">
                    {item.itemNumber && (
                      <span className="bg-black/80 text-[#C5A059] border border-[#C5A059]/30 text-[10px] font-bold px-2 py-0.5 rounded-xs">
                        #{item.itemNumber}
                      </span>
                    )}
                    {item.isPopular && (
                      <span className="bg-[#C5A059] text-black font-bold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-xs flex items-center gap-1 shadow">
                        <Flame className="w-3 h-3" />
                        <span>Эрэлттэй</span>
                      </span>
                    )}
                    {item.isSpicy && (
                      <span className="bg-red-900/90 text-red-200 border border-red-500/40 font-bold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-xs">
                        🌶️ Халуун
                      </span>
                    )}
                  </div>

                  {/* Korean Title overlay */}
                  <div className="absolute bottom-3 right-4 z-10 text-right">
                    <span className="font-serif text-[#C5A059] text-xs font-light tracking-widest">
                      {item.nameKr}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  
                  <div>
                    <h3 className="font-serif text-xl font-medium text-[#F5F2ED] group-hover:text-[#C5A059] transition-colors">
                      {item.name}
                    </h3>
                    <p className="text-xs text-white/50 font-serif italic mb-2">
                      {item.nameEn}
                    </p>
                    <p className="text-xs text-white/70 line-clamp-2 leading-relaxed font-sans font-light">
                      {item.description}
                    </p>
                  </div>

                  {/* Portion Selector if available */}
                  {item.portions && item.portions.length > 0 && (
                    <div className="pt-3 border-t border-white/10 font-sans">
                      <label className="block text-[10px] text-white/50 uppercase tracking-wider mb-1.5 font-medium">
                        Порцын сонголт:
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {item.portions.map((p, idx) => {
                          const isSelected = currentPortion?.label === p.label;
                          return (
                            <button
                              key={idx}
                              onClick={() => handlePortionChange(item.id, p)}
                              className={`text-[10px] p-1.5 rounded-xs border text-center transition-all uppercase tracking-wider ${
                                isSelected
                                  ? 'bg-[#C5A059]/20 text-[#C5A059] border-[#C5A059] font-bold'
                                  : 'bg-[#0C0A09] text-white/60 border-white/10 hover:border-[#C5A059]/30'
                              }`}
                            >
                              <span>{p.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Card Footer Price & Add Button */}
                  <div className="pt-4 border-t border-white/10 flex items-center justify-between font-sans">
                    <div>
                      <span className="text-[10px] text-white/40 uppercase tracking-widest block">Үнэ</span>
                      <span className="font-serif font-bold text-xl text-[#C5A059]">
                        {formatPrice(displayPrice)}
                      </span>
                    </div>

                    <button
                      onClick={() => handleAdd(item)}
                      disabled={!item.isAvailable}
                      className={`flex items-center gap-1.5 px-5 py-2.5 rounded-sm font-bold text-[10px] uppercase tracking-[0.2em] transition-all shadow-md active:scale-95 ${
                        !item.isAvailable
                          ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                          : isJustAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#C5A059] text-black hover:bg-[#b59049]'
                      }`}
                    >
                      {isJustAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Нэмэгдлээ</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Сагслах</span>
                        </>
                      )}
                    </button>
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      )}

    </section>
  );
};
