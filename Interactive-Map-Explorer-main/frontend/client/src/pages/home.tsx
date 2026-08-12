import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { MapPin, Star, ArrowRight } from "lucide-react";
import { SyriaMap } from "@/components/SyriaMap";
import { RegionPanel } from "@/components/RegionPanel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Region, Place } from "@shared/schema";

export default function Home() {
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);

  const { data: regions = [], isLoading: regionsLoading } = useQuery<Region[]>({
    queryKey: ["/api/regions"],
  });

  const { data: places = [], isLoading: placesLoading } = useQuery<Place[]>({
    queryKey: ["/api/regions", selectedRegion, "places"],
    enabled: !!selectedRegion,
    queryFn: async () => {
      if (!selectedRegion) return [] as Place[];
      const res = await fetch(`/api/places/region/${selectedRegion}`);
      if (!res.ok) throw new Error("Failed to fetch places for region");
      return (await res.json()) as Place[];
    },
  });

  const selectedRegionData = regions.find((r) => r.id === selectedRegion);

  const handleRegionClick = (regionId: string) => {
    setSelectedRegion(regionId);
  };

  const handleClosePanel = () => {
    setSelectedRegion(null);
  };

  const featuredRegions = regions.slice(0, 4);

  return (
    <div className="min-h-screen bg-background">
      <main>
        <section className="relative py-12 lg:py-20 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
          <div className="container mx-auto px-4 relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center max-w-3xl mx-auto mb-12"
            >
              <Badge variant="secondary" className="mb-4" data-testid="badge-welcome">
                <Star className="h-3 w-3 mr-1" />
                Welcome to Syria
              </Badge>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-foreground mb-4 leading-tight">
                Discover the Cradle of
                <span className="text-primary block sm:inline"> Civilization</span>
              </h2>
              <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
                Journey through ancient cities, marvel at UNESCO World Heritage sites, 
                and experience the rich cultural tapestry of one of history's most 
                significant regions.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-accent/10 rounded-2xl blur-3xl -z-10" />
              <div className="bg-card/50 backdrop-blur-sm rounded-2xl border border-card-border p-4 sm:p-8">
                {regionsLoading ? (
                  <div className="w-full max-w-4xl mx-auto aspect-[5/4]">
                    <Skeleton className="w-full h-full rounded-xl" />
                  </div>
                ) : (
                  <SyriaMap
                    regions={regions}
                    selectedRegion={selectedRegion}
                    onRegionClick={handleRegionClick}
                    onRegionHover={() => {}}
                  />
                )}
                <p className="text-center text-sm text-muted-foreground mt-4" data-testid="text-map-instruction">
                  <MapPin className="inline h-4 w-4 mr-1" />
                  Click on any region to explore its treasures
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="py-12 lg:py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-2xl font-serif font-semibold text-foreground">
                  Featured Destinations
                </h3>
                <p className="text-muted-foreground text-sm mt-1">
                  Must-visit regions in Syria
                </p>
              </div>
              <Button variant="ghost" size="sm" className="hidden sm:flex gap-1" data-testid="button-view-all">
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {regionsLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-48 rounded-xl" />
                ))
              ) : (
                featuredRegions.map((region, index) => (
                  <motion.div
                    key={region.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    onClick={() => handleRegionClick(region.id)}
                    className="group relative bg-card rounded-xl border border-card-border overflow-hidden cursor-pointer hover-elevate"
                    data-testid={`featured-region-${region.id}`}
                  >
                    <div className="aspect-[4/3] bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                      <MapPin className="h-12 w-12 text-primary/40 group-hover:text-primary/60 transition-colors" />
                    </div>
                    <div className="p-4">
                      <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors" data-testid={`text-region-name-${region.id}`}>
                        {region.name}
                      </h4>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2" data-testid={`text-region-desc-${region.id}`}>
                        {region.description}
                      </p>
                      {region.highlights && region.highlights.length > 0 && (
                        <div className="flex gap-1 mt-2 overflow-hidden">
                          <Badge variant="outline" className="text-xs truncate" data-testid={`badge-highlight-${region.id}`}>
                            {region.highlights[0]}
                          </Badge>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </section>

        <section className="py-12 lg:py-16">
          <div className="container mx-auto px-4">
            <div className="bg-gradient-to-r from-primary to-primary/80 rounded-2xl p-8 lg:p-12 text-center">
              <h3 className="text-2xl lg:text-3xl font-serif font-bold text-primary-foreground mb-4">
                Ready to Explore Syria?
              </h3>
              <p className="text-primary-foreground/80 mb-6 max-w-xl mx-auto">
                Start your journey through centuries of history, breathtaking 
                landscapes, and warm hospitality.
              </p>
              <Button 
                size="lg" 
                variant="secondary"
                className="font-semibold"
                data-testid="button-start-journey"
              >
                Start Your Journey
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="font-serif font-semibold text-foreground">
                Discover Syria
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Explore the beauty and heritage of Syria
            </p>
          </div>
        </div>
      </footer>

      <RegionPanel
        region={selectedRegionData || null}
        places={places}
        isOpen={!!selectedRegion}
        onClose={handleClosePanel}
        isLoading={placesLoading}
      />
    </div>
  );
}