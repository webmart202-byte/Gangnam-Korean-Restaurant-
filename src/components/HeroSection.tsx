import React, { useEffect, useState } from 'react';
import { Utensils, Flame, Sparkles, ChevronDown, ArrowRight, ShieldCheck, Clock, MapPin } from 'lucide-react';
import { BannerSettings, DEFAULT_BANNER_SETTINGS } from '../types';

interface HeroSectionProps {
  onExploreMenu: () => void;
  onOrderOnline: () => void;
  bannerSettings?: BannerSettings;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreMenu,
  onOrderOnline,
  bannerSettings = DEFAULT_BANNER_SETTINGS,
}) => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const {
    heroEyebrow = DEFAULT_BANNER_SETTINGS.heroEyebrow,
    heroTitleMain = DEFAULT_BANNER_SETTINGS.heroTitleMain,
    heroTitleSub = DEFAULT_BANNER_SETTINGS.heroTitleSub,
    heroDescription = DEFAULT_BANNER_SETTINGS.heroDescription,
  } = bannerSettings;

  return (
    <section className="relative min-h-[85vh] lg:min-h-[90vh] flex items-center justify-center overflow-hidden bg-[#0C0A09] py-12 lg:py-16 px-6 lg:px-12">
      
      {/* Background Gradients & Glow */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-transform duration-300 ease-out scale-105 opacity-20"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=2000&q=85')`,
          transform: `translateY(${scrollY * 0.2}px)`,
        }}
      />

      <div className="absolute inset-0 bg-gradient-to-t from-[#0C0A09] via-[#0C0A09]/90 to-[#0C0A09]/70" />
      <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-[#1A1815] rounded-full blur-3xl opacity-60 pointer-events-none" />

      {/* Hero Content Grid Container */}
      <div className="relative z-10 max-w-7xl mx-auto w-full flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-16">
        
        {/* Left Column: Headlines & Actions */}
        <div className="w-full lg:w-1/2 text-left space-y-8">
          
          {/* Top Eyebrow Badge */}
          <div className="inline-block px-3 py-1 border border-white/20 text-[9px] uppercase tracking-[0.4em] font-sans text-white/60">
            {heroEyebrow}
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif leading-[1.15] text-[#F5F2ED] italic whitespace-pre-line">
            {heroTitleMain}
          </h1>

          <p className="text-[#C5A059] font-serif text-sm tracking-widest uppercase">
            {heroTitleSub}
          </p>

          <p className="text-white/60 max-w-md font-sans text-sm sm:text-base leading-relaxed font-light whitespace-pre-line">
            {heroDescription}
          </p>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <button
              onClick={onOrderOnline}
              className="bg-[#C5A059] text-black px-8 py-4 font-sans text-[11px] font-bold uppercase tracking-[0.2em] rounded-sm hover:bg-[#b59049] transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              <Utensils className="w-4 h-4" />
              <span>Захиалга өгөх</span>
            </button>

            <button
              onClick={onExploreMenu}
              className="border border-white/30 text-white/90 px-8 py-4 font-sans text-[11px] uppercase tracking-[0.2em] rounded-sm hover:bg-white/5 transition-all flex items-center justify-center gap-2"
            >
              <span>Цэс үзэх</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C5A059]" />
            </button>
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10 text-xs font-sans">
            <div>
              <span className="text-[#C5A059] font-bold block">100% Charcoal</span>
              <span className="text-white/40 text-[10px]">Тусгай нүүрс</span>
            </div>
            <div>
              <span className="text-[#C5A059] font-bold block">Fresh Meat</span>
              <span className="text-white/40 text-[10px]">Шинэ мах</span>
            </div>
            <div>
              <span className="text-[#C5A059] font-bold block">Golden Rose 2F</span>
              <span className="text-white/40 text-[10px]">Дархан хот</span>
            </div>
          </div>

        </div>

        {/* Right Column: Visual Arch Showcase */}
        <div className="w-full lg:w-1/2 flex items-center justify-center relative py-6">
          <div className="absolute inset-0 bg-gradient-to-tr from-[#1A1815] to-transparent rounded-full blur-3xl opacity-50 pointer-events-none" />
          
          <div className="w-[300px] sm:w-[400px] lg:w-[440px] h-[400px] sm:h-[500px] lg:h-[520px] bg-[#141210] rounded-[160px] sm:rounded-[180px] border border-[#C5A059]/30 relative overflow-hidden flex items-center justify-center shadow-2xl group">
            <div 
              className="absolute inset-0 bg-cover bg-center opacity-80 group-hover:scale-105 transition-transform duration-700" 
              style={{ backgroundImage: `url('https://images.unsplash.com/photo-1615937657715-bc7b4b7962c1?auto=format&fit=crop&q=80&w=1000')` }} 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0C0A09] via-transparent to-transparent opacity-80" />
            <div className="absolute bottom-10 left-0 right-0 text-center">
              <span className="text-[10px] tracking-[0.5em] text-white/90 uppercase font-sans font-medium">
                Authentic Korean BBQ
              </span>
            </div>
          </div>

          {/* Floating Detail Circle Badge */}
          <div className="absolute top-6 right-2 sm:right-6 bg-[#C5A059] text-black w-24 h-24 rounded-full flex flex-col items-center justify-center text-center p-2 shadow-2xl animate-float pointer-events-none">
            <span className="text-[8px] font-sans font-bold uppercase leading-none text-black/70">Est.</span>
            <span className="text-xl font-bold italic font-serif text-black">2024</span>
            <span className="text-[8px] font-sans tracking-widest uppercase font-semibold text-black/80">Gangnam</span>
          </div>
        </div>

      </div>

      {/* Bottom Scroll Indicator */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1 opacity-50 hover:opacity-100 transition-opacity">
        <span className="text-[9px] text-[#C5A059] tracking-[0.3em] uppercase font-sans">Доош гүйлгэх</span>
        <ChevronDown className="w-3.5 h-3.5 text-[#C5A059] animate-bounce" />
      </div>

    </section>
  );
};
