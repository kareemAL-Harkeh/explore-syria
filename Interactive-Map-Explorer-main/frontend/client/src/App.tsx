import { Switch, Route, useLocation } from "wouter";
import { useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navbar } from "@/components/Navbar";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Posts from "@/pages/posts";
import Admin from "@/pages/admin";
import RegionDetail from "@/pages/region-detail";
import CityDetail from "@/pages/city-detail";
import AboutUs from "./pages/about";
import Login from "./pages/login";
import Register from "./pages/Register";
import InfluencerProfile from "./pages/influencer-profile";
import CraftDetailPage from "./pages/craft-detail";
import Places from "./pages/places";
import { Footer } from "./components/Footer";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/about" component={AboutUs} />
      <Route path="/posts" component={Posts} />
      <Route path="/places" component={Places} />
      <Route path="/admin" component={Admin} />
      <Route path="/profile/:id" component={InfluencerProfile} />
      <Route path="/crafts/:slug" component={CraftDetailPage} />
      <Route path="/regions/:id" component={RegionDetail} />
      <Route path="/cities/:id" component={CityDetail} />
      <Route path="/login" component={Login} />
      <Route path="/Register" component={Register} />
      <Route component={NotFound} />
    </Switch>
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
  return (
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
  );
}

export default App;
