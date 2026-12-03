import { Switch, Route, useLocation } from "wouter";
import { Suspense, lazy, useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navbar } from "@/components/Navbar";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import { Footer } from "./components/Footer";
import { refreshAuth } from "./lib/auth";
import { LanguageProvider } from "./lib/LanguageContext";

// Every other page is loaded on demand, so the first visit downloads far less JavaScript.
const Posts = lazy(() => import("@/pages/posts"));
const Admin = lazy(() => import("@/pages/admin"));
const RegionDetail = lazy(() => import("@/pages/region-detail"));
const CityDetail = lazy(() => import("@/pages/city-detail"));
const AboutUs = lazy(() => import("./pages/about"));
const Login = lazy(() => import("./pages/login"));
const Register = lazy(() => import("./pages/Register"));
const InfluencerProfile = lazy(() => import("./pages/influencer-profile"));
const CraftDetailPage = lazy(() => import("./pages/craft-detail"));
const Places = lazy(() => import("./pages/places"));
const PlaceDetail = lazy(() => import("./pages/place-detail"));

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center" role="status" aria-label="جارٍ التحميل">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  );
}


function Router() {
  return (
    <Suspense fallback={<PageLoader />}>
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/about" component={AboutUs} />
      <Route path="/posts" component={Posts} />
      <Route path="/places" component={Places} />
      <Route path="/places/:id" component={PlaceDetail} />
      <Route path="/admin" component={Admin} />
      <Route path="/profile/:id" component={InfluencerProfile} />
      <Route path="/crafts/:slug" component={CraftDetailPage} />
      <Route path="/regions/:id" component={RegionDetail} />
      <Route path="/cities/:id" component={CityDetail} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route component={NotFound} />
    </Switch>
    </Suspense>
  );
}

function ScrollToTop() {
  const [location] = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [location]);

  return null;
}

function App() {
  useEffect(() => { void refreshAuth(); }, []);
  return (
    <LanguageProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />

        {/* 2. تضمين النافبار هنا ليكون ثابتًا فوق كل الصفحات */}
        <Navbar />
        <ScrollToTop />

        {/* محتوى الصفحات المتغيرة سيعرض هنا بالأسفل بناءً على الرابط */}
        <Router />
        <Footer />
      </TooltipProvider>
    </QueryClientProvider>
    </LanguageProvider>
  );
}

export default App;
