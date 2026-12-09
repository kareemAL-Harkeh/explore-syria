import { useState } from "react";
import { Compass, Heart, Languages, Menu, Route as RouteIcon, Search } from "lucide-react";
import { NotificationBell } from "@/components/NotificationBell";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/LanguageContext";

export function Navbar() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { language, direction, toggleLanguage, t, tr } = useLanguage();
  const userRole = user?.role?.toUpperCase();
  const userId = user?.id;
  const isAdmin = userRole === "ADMIN";
  const isInfluencerOrAdmin = isAdmin || userRole === "INFLUENCER";

  const navItems = [
    { href: "/about", label: t("About us") },
    { href: "/places", label: t("Places") },
    { href: "/posts", label: t("Stories") },
    ...(isAuthenticated && isAdmin ? [{ href: "/admin", label: t("Dashboard") }] : []),
    ...(isAuthenticated && isInfluencerOrAdmin && userId ? [{ href: `/profile/${encodeURIComponent(userId)}`, label: t("My profile") }] : []),
  ];

  // Personal pages: icon buttons on desktop, text links inside the mobile menu.
  const memberItems = isAuthenticated
    ? [
        { href: "/favorites", label: tr("مفضلتي", "Favourites"), icon: Heart },
        { href: "/trips", label: tr("رحلاتي", "My trips"), icon: RouteIcon },
      ]
    : [];
  const iconButtonClass = (href: string) =>
    `hidden h-9 w-9 items-center justify-center rounded-md text-[#F1E7D5]/80 hover:bg-[#F1E7D5]/10 hover:text-[#F1E7D5] sm:flex ${location.startsWith(href) ? "bg-[#F1E7D5]/10 text-[#F1E7D5]" : ""}`;

  return (
    <header className="sticky top-0 z-[2000] border-b-2 border-[#C79A3E]/25 bg-[#2B1D14]/95 backdrop-blur-md" dir={direction}>
      <div className="container mx-auto flex h-16 items-center justify-between gap-3 px-4">
        <div className="flex items-center gap-3 shrink-0" data-testid="header-logo">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#A6432E] to-[#A6432E]/70">
            <Compass className="h-5 w-5 text-[#F1E7D5]" />
          </div>
          <Link href="/" className="font-heading text-lg font-bold text-[#F1E7D5] transition-colors hover:text-[#C79A3E]" data-testid="header-title">SURA</Link>
        </div>

        <nav className="flex items-center gap-1 font-sans" aria-label="Main navigation">
          {navItems.map((item) => (
            <Button key={item.href} asChild variant="ghost" size="sm"
              className={`hidden sm:flex text-[#F1E7D5]/80 hover:bg-[#F1E7D5]/10 hover:text-[#F1E7D5] ${location === item.href || (item.href.startsWith("/profile") && location.startsWith("/profile/")) ? "bg-[#F1E7D5]/10 text-[#F1E7D5]" : ""}`}>
              <Link href={item.href}>{item.label}</Link>
            </Button>
          ))}
          <Link href="/search" className={iconButtonClass("/search")} aria-label={tr("بحث", "Search")} title={tr("بحث", "Search")}>
            <Search className="h-5 w-5" />
          </Link>
          {memberItems.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={iconButtonClass(href)} aria-label={label} title={label}>
              <Icon className="h-5 w-5" />
            </Link>
          ))}
          {isAuthenticated && <NotificationBell />}
          {isAuthenticated ? (
            <Button variant="ghost" size="sm" className="hidden sm:flex text-[#F1E7D5]/80 hover:bg-[#F1E7D5]/10 hover:text-[#A6432E]" onClick={logout}>{t("Log out")}</Button>
          ) : (
            <Button asChild size="sm" className="hidden sm:flex bg-[#C79A3E] font-semibold text-[#2B1D14] hover:bg-[#C79A3E]/90">
              <Link href="/login">{t("Log in")}</Link>
            </Button>
          )}

          <Button type="button" variant="outline" size="sm" onClick={toggleLanguage}
            className="h-9 gap-1.5 border-[#C79A3E]/50 bg-transparent px-2.5 text-xs font-bold text-[#F1E7D5] hover:bg-[#F1E7D5]/10 hover:text-[#C79A3E]"
            aria-label={language === "ar" ? "Switch to English" : "التبديل إلى العربية"}
            title={language === "ar" ? "Switch to English" : "التبديل إلى العربية"}>
            <Languages className="h-4 w-4" />
            {language === "ar" ? "EN" : "عربي"}
          </Button>
          <ThemeToggle />

          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="sm:hidden text-[#F1E7D5] hover:bg-[#F1E7D5]/10 hover:text-[#C79A3E]" aria-label={t("Open menu")}>
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side={direction === "rtl" ? "right" : "left"} className="w-[min(86vw,22rem)] border-[#C79A3E]/25 bg-[#2B1D14] p-6 text-[#F1E7D5] sm:max-w-xs" dir={direction}>
              <SheetHeader className={direction === "rtl" ? "border-b border-[#C79A3E]/20 pb-5 text-right" : "border-b border-[#C79A3E]/20 pb-5 text-left"}>
                <SheetTitle className="font-heading text-xl text-[#F1E7D5]">SURA</SheetTitle>
                <SheetDescription className="font-sans text-[#F1E7D5]/60">{t("Explore Syria")}</SheetDescription>
              </SheetHeader>
              <div className="mt-6 flex flex-col gap-2 font-sans">
                {[...navItems, { href: "/search", label: tr("بحث", "Search") }, ...memberItems].map((item) => <MobileNavLink key={item.href} href={item.href} active={location === item.href} direction={direction} onClick={() => setMobileMenuOpen(false)}>{item.label}</MobileNavLink>)}
                {isAuthenticated ? (
                  <button type="button" className="mt-3 border-t border-[#C79A3E]/20 px-3 pt-4 text-start text-sm font-semibold text-[#A6432E] hover:text-[#F1E7D5]" onClick={() => { logout(); setMobileMenuOpen(false); }}>{t("Log out")}</button>
                ) : <MobileNavLink href="/login" active={location === "/login"} direction={direction} onClick={() => setMobileMenuOpen(false)} accent>{t("Log in")}</MobileNavLink>}
                <button type="button" onClick={() => { toggleLanguage(); setMobileMenuOpen(false); }} className="mt-2 flex items-center gap-2 rounded-md border border-[#C79A3E]/30 px-3 py-3 text-sm font-semibold text-[#C79A3E]">
                  <Languages className="h-4 w-4" /> {language === "ar" ? "English" : "العربية"}
                </button>
              </div>
            </SheetContent>
          </Sheet>
        </nav>
      </div>
    </header>
  );
}

function MobileNavLink({ href, active, accent = false, direction, onClick, children }: {
  href: string; active: boolean; accent?: boolean; direction: "rtl" | "ltr"; onClick: () => void; children: string;
}) {
  return (
    <Link href={href} onClick={onClick}
      className={`rounded-md px-3 py-3 text-sm font-semibold transition-colors ${direction === "rtl" ? "text-right" : "text-left"} ${
        accent ? "bg-[#C79A3E] text-[#2B1D14] hover:bg-[#C79A3E]/90" :
        active ? "bg-[#F1E7D5]/10 text-[#C79A3E]" : "text-[#F1E7D5]/80 hover:bg-[#F1E7D5]/10 hover:text-[#F1E7D5]"
      }`}>{children}</Link>
  );
}
