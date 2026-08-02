import React from 'react';
import { MapPin, Phone, Facebook, Clock, ExternalLink } from 'lucide-react';

const GOOGLE_MAPS_URL = 'https://www.google.com/maps/place/Gangnam+Korean+restaurant/@49.4693148,105.9630431,18z/data=!4m6!3m5!1s0x5da2dd2a4364a017:0xb5739d85d4190664!8m2!3d49.4693487!4d105.9619123!16s%2Fg%2F11lt1jnptf!5m1!1e1?entry=ttu&g_ep=EgoyMDI2MDcyOS4wIKXMDSoASAFQAw%3D%3D';
const FACEBOOK_URL = 'https://www.facebook.com/search/top?q=Gangnam%20korean%20restaurant';

export const LocationBanner: React.FC = () => {
  return (
    <div className="bg-[#080706] border-b border-white/10 text-white/80 py-2.5 px-4 text-xs">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        
        {/* Clickable Location Link */}
        <a
          href={GOOGLE_MAPS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-2 hover:text-[#C5A059] transition-colors text-center md:text-left"
          title="Google Maps дээр байршил харах"
        >
          <span className="p-1 rounded-full bg-[#C5A059]/10 text-[#C5A059] group-hover:bg-[#C5A059]/20 transition-colors">
            <MapPin className="w-3.5 h-3.5" />
          </span>
          <span className="font-sans font-light tracking-wide text-white/80 group-hover:text-[#C5A059]">
            Дархан хот, Golden Rose рестораны 2 давхар, Gangnam Korean Restaurant
          </span>
          <ExternalLink className="w-3 h-3 text-[#C5A059]/60 group-hover:text-[#C5A059] opacity-0 group-hover:opacity-100 transition-all" />
        </a>

        {/* Contact info & Socials */}
        <div className="flex flex-wrap items-center justify-center gap-5 text-white/70 font-sans text-[11px]">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>Өдөр бүр: 10:00 - 23:00</span>
          </div>

          <a
            href="tel:+97699906015"
            className="flex items-center gap-1.5 hover:text-[#C5A059] transition-colors font-medium text-[#C5A059]"
          >
            <Phone className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>+976 9990 6015</span>
          </a>

          <a
            href={FACEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-black hover:bg-[#C5A059] transition-all bg-[#C5A059]/10 px-3 py-1 border border-[#C5A059]/30 text-[#C5A059] uppercase tracking-widest text-[10px]"
          >
            <Facebook className="w-3.5 h-3.5" />
            <span>Facebook</span>
          </a>
        </div>

      </div>
    </div>
  );
};
