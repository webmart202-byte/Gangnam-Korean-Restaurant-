import React from 'react';
import { UtensilsCrossed, MapPin, Phone, Facebook, Lock } from 'lucide-react';

interface FooterProps {
  onOpenAdmin: () => void;
  onSelectCategory?: (categorySlug: string) => void;
}

const GOOGLE_MAPS_URL = 'https://www.google.com/maps/place/Gangnam+Korean+restaurant/@49.4693148,105.9630431,18z/data=!4m6!3m5!1s0x5da2dd2a4364a017:0xb5739d85d4190664!8m2!3d49.4693487!4d105.9619123!16s%2Fg%2F11lt1jnptf!5m1!1e1?entry=ttu&g_ep=EgoyMDI2MDcyOS4wIKXMDSoASAFQAw%3D%3D';
const FACEBOOK_URL = 'https://www.facebook.com/search/top?q=Gangnam%20korean%20restaurant';

export const Footer: React.FC<FooterProps> = ({ onOpenAdmin }) => {
  return (
    <footer className="bg-[#080706] border-t border-white/10 text-white/70 pt-16 pb-8 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 pb-12 border-b border-white/10">
          
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-sm bg-[#141210] border border-[#C5A059]/40 flex items-center justify-center">
                <UtensilsCrossed className="w-5 h-5 text-[#C5A059]" />
              </div>
              <span className="text-2xl font-light tracking-[0.2em] text-[#C5A059] uppercase font-serif">
                GANGNAM
              </span>
            </div>
            
            <p className="text-xs text-white/50 max-w-sm leading-relaxed font-light">
              Дархан хотод Солонгос улсын уламжлалт хэв маягтай шарсан мах, амтат шөл болон дээд зэргийн зоогийг тухтай орчинд танд өргөн барьж байна.
            </p>

            <div className="pt-2 flex items-center gap-3">
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-sm bg-[#141210] border border-white/10 text-[#C5A059] hover:bg-[#C5A059] hover:text-black transition-all"
                title="Facebook Хуудас"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="tel:+97699906015"
                className="p-2.5 rounded-sm bg-[#141210] border border-white/10 text-[#C5A059] hover:bg-[#C5A059] hover:text-black transition-all"
                title="Утсаар холбогдох"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Location & Hours */}
          <div className="space-y-3">
            <h4 className="font-sans text-[10px] uppercase tracking-[0.3em] text-[#C5A059] font-medium">
              Хаяг Байршил
            </h4>
            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-white/70 hover:text-[#C5A059] flex items-start gap-2 transition-colors font-light"
            >
              <MapPin className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
              <span>Дархан хот, Golden Rose рестораны 2 давхар, Gannam Korean Restaurant</span>
            </a>
            <div className="pt-2 text-xs text-white/50 space-y-1 font-light">
              <p><strong className="text-white/80 font-normal">Цагийн хуваарь:</strong></p>
              <p>Өдөр бүр: 10:00 - 23:00</p>
            </div>
          </div>

          {/* Quick Contact */}
          <div className="space-y-3">
            <h4 className="font-sans text-[10px] uppercase tracking-[0.3em] text-[#C5A059] font-medium">
              Захиалгын Утас
            </h4>
            <a
              href="tel:+97699906015"
              className="text-xl font-serif text-[#C5A059] hover:text-white transition-colors block"
            >
              +976 9990 6015
            </a>
            <p className="text-xs text-white/40 font-light">
              Ширээ болон хүргэлтийн захиалгыг утсаар болон сайтаар шууд авах боломжтой.
            </p>
          </div>

        </div>

        {/* Bottom Bar with MANDATORY Hidden Admin Entry Link */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-white/40 gap-4 font-light">
          <p>© {new Date().getFullYear()} Gangnam Korean Restaurant. All rights reserved.</p>

          {/* Hidden Admin Entry Button at Absolute Bottom */}
          <button
            onClick={onOpenAdmin}
            className="flex items-center gap-1.5 text-white/30 hover:text-[#C5A059] transition-colors py-1 px-2 rounded hover:bg-white/5"
            title="Админ Нэвтрэх Хэсэг"
          >
            <Lock className="w-3 h-3" />
            <span>Админ Нэвтрэх</span>
          </button>
        </div>

      </div>
    </footer>
  );
};
