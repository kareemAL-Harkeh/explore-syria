import { Compass } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { jwtDecode } from "jwt-decode"; // 🌟 استيراد مكتبة فك التوكن

function CustomNavLink({ to, children, active }: any) {
  return (
    <Link
      to={to}
      className={`text-lg font-serif font-semibold text-foreground ${active ? "underline" : ""}`}
    >
      {children}
    </Link>
  );
}

export function Navbar() {
  const [location] = useLocation();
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
      userRole = decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] || decoded["role"];
      userId = decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/nameidentifier"] || decoded?.sub || null;
    } catch (error) {
      console.error("Failed to decode token:", error);
    }
  }

  return (
    <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo and Title */}
        <div className="flex items-center gap-3" data-testid="header-logo">
          <div className="w-10 h-10 rounded-md bg-primary flex items-center justify-center">
            <Compass className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-serif font-semibold text-foreground" data-testid="header-title">
              <CustomNavLink to="/" active={location === "/"}>Discover Syria</CustomNavLink>
            </h1>
          </div>
        </div>

        {/* Navigation Actions */}
        <nav className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="hidden sm:flex" data-testid="nav-destinations">
            <Link href="/about">About Us</Link>
          </Button>

          <Button asChild variant="ghost" size="sm" className="hidden sm:flex" data-testid="nav-culture">
            <Link href="/posts">Posts</Link>
          </Button>

          {isAuthenticated ? (
            <>
              {/* 🌟 التعديل السليم والمضمون: الفحص يتم عبر الـ userRole المستخرج محلياً */}
              {userRole === "Admin" && (
                <Button asChild variant="ghost" size="sm" className="hidden sm:flex" data-testid="nav-admin">
                  <Link href="/admin">Admin</Link>
                </Button>
              )}

              {(userRole === "Influencer" || userRole === "Admin") && userId && (
                <Button asChild variant="ghost" size="sm" className="hidden sm:flex" data-testid="nav-profile">
                  <Link href={`/profile/${encodeURIComponent(userId)}`}>My Profile</Link>
                </Button>
              )}
              
              <Button variant="ghost" size="sm" className="hidden sm:flex" data-testid="nav-logout" onClick={logout}>
                Logout
              </Button>
            </>
          ) : (
            <Button asChild variant="ghost" size="sm" className="hidden sm:flex" data-testid="nav-login">
              <Link href="/login">Login</Link>
            </Button>
          )}

          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}