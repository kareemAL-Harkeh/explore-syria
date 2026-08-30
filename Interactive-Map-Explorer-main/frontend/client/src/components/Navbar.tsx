// src/components/Navbar.tsx
import { useState } from "react";
import { Compass, Menu } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { jwtDecode } from "jwt-decode";
import { OrnamentalMotif } from "@/components/OrnamentalMotif";

function CustomNavLink({ to, children, active }: any) {
  return (
    <Link
      to={to}
      className={`relative text-sm font-semibold font-[El_Messiri] text-[#F1E7D5]/80 hover:text-[#F1E7D5] transition-colors pb-1 ${
        active ? "text-[#F1E7D5]" : ""
      }`}
    >
      {children}
    </Link>
  );
}

export function Navbar() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // 🌟 استدعينا الـ token الحقيقي المتوفر في الـ useAuth لكي نستخدمه
  const { isAuthenticated, token, logout } = useAuth();

  // 🛡️ استخراج الرول و الـ id برمجياً وأمان من التوكن المخزن
  let userRole: string | null = null;
  let userId: string | null = null;

  if (isAuthenticated && token) {
    try {
      // فك تشفير التوكن لقراءة الـ Claims المبعوثة من الباك إند
      const decoded: any = jwtDecode(token);

      // قراءة حقول الـ Claims القياسية لـ Microsoft
      userRole =
        decoded[
          "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
        ] || decoded["role"];
      userId =
        decoded[
          "http://schemas.microsoft.com/ws/2008/06/identity/claims/nameidentifier"
        ] ||
        decoded?.sub ||
        null;
    } catch (error) {
      console.error("Failed to decode token:", error);
    }
  }

  return (
    <header
      className="sticky top-0 z-[2000] border-b-2 border-[#C79A3E]/25 bg-[#2B1D14]/95 backdrop-blur-md"
      dir="rtl"
    >
      <div className="container mx-auto flex h-16 items-center justify-between gap-4 px-4">
        {/* الشعار والعنوان */}
        <div className="flex items-center gap-3" data-testid="header-logo">
          <div className="relative w-10 h-10 rounded-lg bg-gradient-to-br from-[#A6432E] to-[#A6432E]/70 flex items-center justify-center shrink-0">
            <Compass className="h-5 w-5 text-[#F1E7D5]" />
          </div>
          <h1
            className="text-lg font-bold font-[Reem_Kufi]"
            data-testid="header-title"
          >
            <CustomNavLink to="/" active={location === "/"}>
              SURA
            </CustomNavLink>
          </h1>
        </div>

        {/* روابط التنقل */}
        <nav className="flex items-center gap-1">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="hidden sm:flex text-[#F1E7D5]/80 hover:text-[#F1E7D5] hover:bg-[#F1E7D5]/10"
            data-testid="nav-destinations"
          >
            <Link href="/about">من نحن</Link>
          </Button>

          <Button
            asChild
            variant="ghost"
            size="sm"
            className="hidden sm:flex text-[#F1E7D5]/80 hover:text-[#F1E7D5] hover:bg-[#F1E7D5]/10"
            data-testid="nav-culture"
          >
            <Link href="/posts">القصص</Link>
          </Button>

          {isAuthenticated ? (
            <>
              {/* 🌟 التعديل السليم والمضمون: الفحص يتم عبر الـ userRole المستخرج محلياً */}
              {userRole === "Admin" && (
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="hidden sm:flex text-[#F1E7D5]/80 hover:text-[#F1E7D5] hover:bg-[#F1E7D5]/10"
                  data-testid="nav-admin"
                >
                  <Link href="/admin">لوحة التحكم</Link>
                </Button>
              )}

              {(userRole === "Influencer" || userRole === "Admin") &&
                userId && (
                  <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="hidden sm:flex text-[#F1E7D5]/80 hover:text-[#F1E7D5] hover:bg-[#F1E7D5]/10"
                    data-testid="nav-profile"
                  >
                    <Link href={`/profile/${encodeURIComponent(userId)}`}>
                      ملفي الشخصي
                    </Link>
                  </Button>
                )}

              <Button
                variant="ghost"
                size="sm"
                className="hidden sm:flex text-[#F1E7D5]/80 hover:text-[#A6432E] hover:bg-[#F1E7D5]/10"
                data-testid="nav-logout"
                onClick={logout}
              >
                تسجيل الخروج
              </Button>
            </>
          ) : (
            <Button
              asChild
              size="sm"
              className="hidden sm:flex bg-[#C79A3E] text-[#2B1D14] hover:bg-[#C79A3E]/90 font-semibold"
              data-testid="nav-login"
            >
              <Link href="/login">تسجيل الدخول</Link>
            </Button>
          )}

          <ThemeToggle />

          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="sm:hidden text-[#F1E7D5] hover:bg-[#F1E7D5]/10 hover:text-[#C79A3E]"
                aria-label="فتح القائمة"
                data-testid="nav-mobile-menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[min(86vw,22rem)] border-[#C79A3E]/25 bg-[#2B1D14] p-6 text-[#F1E7D5] sm:max-w-xs"
            >
              <SheetHeader className="border-b border-[#C79A3E]/20 pb-5 text-right">
                <SheetTitle className="font-[Reem_Kufi] text-xl text-[#F1E7D5]">
                  SURA
                </SheetTitle>
                <SheetDescription className="text-[#F1E7D5]/60">
                  استكشف سوريا
                </SheetDescription>
              </SheetHeader>
              <div className="mt-6 flex flex-col gap-2">
                <MobileNavLink
                  href="/about"
                  active={location === "/about"}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  من نحن
                </MobileNavLink>
                <MobileNavLink
                  href="/posts"
                  active={location === "/posts"}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  القصص
                </MobileNavLink>
                {isAuthenticated && userRole === "Admin" && (
                  <MobileNavLink
                    href="/admin"
                    active={location === "/admin"}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    لوحة التحكم
                  </MobileNavLink>
                )}
                {isAuthenticated &&
                  (userRole === "Influencer" || userRole === "Admin") &&
                  userId && (
                    <MobileNavLink
                      href={`/profile/${encodeURIComponent(userId)}`}
                      active={location.startsWith("/profile/")}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      ملفي الشخصي
                    </MobileNavLink>
                  )}
                {isAuthenticated ? (
                  <button
                    type="button"
                    className="mt-3 border-t border-[#C79A3E]/20 px-3 pt-4 text-right font-[El_Messiri] text-sm font-semibold text-[#A6432E] transition-colors hover:text-[#F1E7D5]"
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    data-testid="nav-mobile-logout"
                  >
                    تسجيل الخروج
                  </button>
                ) : (
                  <MobileNavLink
                    href="/login"
                    active={location === "/login"}
                    onClick={() => setMobileMenuOpen(false)}
                    accent
                  >
                    تسجيل الدخول
                  </MobileNavLink>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </nav>
      </div>
    </header>
  );
}

function MobileNavLink({
  href,
  active,
  accent = false,
  onClick,
  children,
}: {
  href: string;
  active: boolean;
  accent?: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`rounded-md px-3 py-3 text-right font-[El_Messiri] text-sm font-semibold transition-colors ${
        accent
          ? "bg-[#C79A3E] text-[#2B1D14] hover:bg-[#C79A3E]/90"
          : active
            ? "bg-[#F1E7D5]/10 text-[#C79A3E]"
            : "text-[#F1E7D5]/80 hover:bg-[#F1E7D5]/10 hover:text-[#F1E7D5]"
      }`}
    >
      {children}
    </Link>
  );
}
