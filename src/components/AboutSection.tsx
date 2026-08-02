import React from 'react';
import { Flame, Utensils, HeartHandshake, MapPin, ExternalLink, Award } from 'lucide-react';
import { BannerSettings, DEFAULT_BANNER_SETTINGS } from '../types';

const GOOGLE_MAPS_URL = 'https://www.google.com/maps/place/Gangnam+Korean+restaurant/@49.4693148,105.9630431,18z/data=!4m6!3m5!1s0x5da2dd2a4364a017:0xb5739d85d4190664!8m2!3d49.4693487!4d105.9619123!16s%2Fg%2F11lt1jnptf!5m1!1e1?entry=ttu&g_ep=EgoyMDI2MDcyOS4wIKXMDSoASAFQAw%3D%3D';

interface AboutSectionProps {
  bannerSettings?: BannerSettings;
}

export const AboutSection: React.FC<AboutSectionProps> = ({
  bannerSettings = DEFAULT_BANNER_SETTINGS,
}) => {
  const {
    aboutEyebrow = DEFAULT_BANNER_SETTINGS.aboutEyebrow,
    aboutTitle = DEFAULT_BANNER_SETTINGS.aboutTitle,
    aboutParagraph1 = DEFAULT_BANNER_SETTINGS.aboutParagraph1,
    aboutParagraph2 = DEFAULT_BANNER_SETTINGS.aboutParagraph2,
    stat1Value = DEFAULT_BANNER_SETTINGS.stat1Value,
    stat1Label = DEFAULT_BANNER_SETTINGS.stat1Label,
    stat2Value = DEFAULT_BANNER_SETTINGS.stat2Value,
    stat2Label = DEFAULT_BANNER_SETTINGS.stat2Label,
    stat3Value = DEFAULT_BANNER_SETTINGS.stat3Value,
    stat3Label = DEFAULT_BANNER_SETTINGS.stat3Label,
  } = bannerSettings;

  return (
    <section id="about-section" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">
      
      {/* Upper Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-20">
        
        {/* Left Column Text Content */}
        <div className="space-y-8">
          <div className="inline-block px-3 py-1 border border-white/20 text-[9px] uppercase tracking-[0.4em] font-sans text-white/60">
            {aboutEyebrow}
          </div>

          <h2 className="text-3xl sm:text-5xl font-serif font-light text-[#F5F2ED] italic leading-tight whitespace-pre-line">
            {aboutTitle}
          </h2>

          <p className="text-white/70 text-sm leading-relaxed font-sans font-light whitespace-pre-line">
            {aboutParagraph1}
          </p>

          <p className="text-white/60 text-xs sm:text-sm leading-relaxed font-sans font-light whitespace-pre-line">
            {aboutParagraph2}
          </p>

          {/* Stats Badges */}
          <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/10 font-sans">
            <div>
              <span className="font-serif font-light text-2xl sm:text-3xl text-[#C5A059] block">{stat1Value}</span>
              <span className="text-[10px] text-white/40 uppercase tracking-widest">{stat1Label}</span>
            </div>
            <div>
              <span className="font-serif font-light text-2xl sm:text-3xl text-[#C5A059] block">{stat2Value}</span>
              <span className="text-[10px] text-white/40 uppercase tracking-widest">{stat2Label}</span>
            </div>
            <div>
              <span className="font-serif font-light text-2xl sm:text-3xl text-[#C5A059] block">{stat3Value}</span>
              <span className="text-[10px] text-white/40 uppercase tracking-widest">{stat3Label}</span>
            </div>
          </div>

        </div>

        {/* Right Column Image Mosaic */}
        <div className="grid grid-cols-2 gap-4 relative">
          <div className="space-y-4">
            <img
              src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80"
              alt="Korean BBQ Grill"
              className="w-full h-56 object-cover rounded-sm border border-white/10 shadow-2xl"
            />
            <img
              src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80"
              alt="Pork Belly cuts"
              className="w-full h-40 object-cover rounded-sm border border-white/10 shadow-2xl"
            />
          </div>

          <div className="space-y-4 pt-6">
            <img
              src="https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80"
              alt="Bibimbap & Stew"
              className="w-full h-40 object-cover rounded-sm border border-white/10 shadow-2xl"
            />
            <img
              src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80"
              alt="Gourmet Pizza"
              className="w-full h-56 object-cover rounded-sm border border-white/10 shadow-2xl"
            />
          </div>
        </div>

      </div>

      {/* Map Banner Card */}
      <div className="p-8 sm:p-10 rounded-sm bg-[#141210] border border-white/10 flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl font-sans">
        <div className="space-y-2 text-center md:text-left">
          <span className="text-[10px] uppercase tracking-[0.3em] text-[#C5A059] font-medium block">
            Дархан хотод зочлох
          </span>
          <h3 className="font-serif font-light text-2xl sm:text-3xl text-[#F5F2ED]">
            Дархан хот, Golden Rose рестораны 2 давхарт
          </h3>
          <p className="text-white/50 text-xs font-light">
            Google Maps газрын зургаар манай байршлыг хялбархан олж хүрэлцэн ирээрэй.
          </p>
        </div>

        <a
          href={GOOGLE_MAPS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-8 py-4 rounded-sm bg-[#C5A059] text-black hover:bg-[#b59049] font-bold text-[10px] uppercase tracking-[0.2em] transition-all whitespace-nowrap shadow-xl"
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>Google Maps-аар харах</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

    </section>
  );
};
