import { Link } from "wouter";
import { Compass, Mail, MapPin, Facebook, Instagram, Twitter, Youtube } from "lucide-react";
import { OrnamentalMotif, MotifDivider } from "@/components/OrnamentalMotif";
import { useLanguage } from "@/lib/LanguageContext";

export function Footer() {
  const { direction, t } = useLanguage();
  const quickLinks = [
    { label: t("Home"), href: "/" },
    { label: t("About us"), href: "/about" },
    { label: t("Stories"), href: "/posts" },
    { label: t("Log in"), href: "/login" },
  ];
  const destinations = ["Damascus", "Aleppo", "Palmyra", "Latakia", "Krak des Chevaliers"];
  const socialLinks = [
    { icon: Facebook, label: "Facebook" }, { icon: Instagram, label: "Instagram" },
    { icon: Twitter, label: "X (Twitter)" }, { icon: Youtube, label: "YouTube" },
  ];
  return (
    <footer className="border-t-2 border-[#C79A3E]/20 bg-[#2B1D14] pb-8 pt-14" dir={direction}>
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div className="lg:col-span-2">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#A6432E] to-[#A6432E]/70"><Compass className="h-5 w-5 text-[#F1E7D5]" /></div>
              <span className="font-heading text-lg font-bold text-[#F1E7D5]">SURA</span>
            </div>
            <p className="max-w-sm font-sans text-sm leading-relaxed text-[#F1E7D5]/60">
              {t("A community platform bringing Syria's tourism treasures together — from Palmyra's columns to the alleys of Old Damascus, from northern castles to the coast. Every corner of this country has a story worth telling.")}
            </p>
            <div className="mt-5 flex items-center gap-2 text-sm text-[#F1E7D5]/50"><Mail size={15} className="text-[#C79A3E]" /><span dir="ltr">hello@discover-syria.example</span></div>
          </div>
          <div>
            <h4 className="mb-4 font-sans text-sm font-bold uppercase tracking-[0.15em] text-[#C79A3E]">{t("Quick links")}</h4>
            <ul className="space-y-2.5">{quickLinks.map((link) => <li key={link.href}><Link href={link.href} className="text-sm text-[#F1E7D5]/70 transition-colors hover:text-[#F1E7D5]">{link.label}</Link></li>)}</ul>
          </div>
          <div>
            <h4 className="mb-4 font-sans text-sm font-bold uppercase tracking-[0.15em] text-[#C79A3E]">{t("Suggested destinations")}</h4>
            <ul className="space-y-2.5">{destinations.map((place) => <li key={place}><span className="flex items-center gap-1.5 text-sm text-[#F1E7D5]/70"><MapPin size={12} className="text-[#0F6E68]" />{t(place)}</span></li>)}</ul>
          </div>
        </div>
        <div className="flex flex-col items-center justify-between gap-6 pb-10 sm:flex-row">
          <p className="font-sans text-sm text-[#F1E7D5]/50">{t("Follow us for the latest stories and discoveries")}</p>
          <div className="flex items-center gap-2">{socialLinks.map(({ icon: Icon, label }) => <a key={label} href="#" aria-label={label} className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F1E7D5]/15 text-[#F1E7D5]/70 transition-colors hover:border-[#C79A3E] hover:bg-[#C79A3E] hover:text-[#2B1D14]"><Icon size={16} /></a>)}</div>
        </div>
        <MotifDivider count={20} size={14} className="mb-8 text-[#C79A3E]/30" />
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-xs text-[#F1E7D5]/40">© {new Date().getFullYear()} {t("Discover Syria — All rights reserved")}</p>
          <p className="flex items-center gap-1.5 text-sm text-[#F1E7D5]/50"><OrnamentalMotif size={14} color="#C79A3E" />{t("Discover Syria's beauty and rich heritage")}</p>
        </div>
      </div>
    </footer>
  );
}
