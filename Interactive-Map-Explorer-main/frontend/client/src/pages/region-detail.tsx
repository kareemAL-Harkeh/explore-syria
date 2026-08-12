import { useEffect } from "react";
import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Compass, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Region, Place } from "@shared/schema";

export default function RegionDetail() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const { data: region, isLoading: regionLoading } = useQuery<Region | null>({
    queryKey: ["/api/regions", id],
    enabled: !!id,
    queryFn: async () => {
      const res = await fetch(`/api/regions/${id}`);
      if (!res.ok) return null;
      return (await res.json()) as Region;
    }
  });

  const { data: places = [], isLoading: placesLoading } = useQuery<Place[]>({
    queryKey: ["/api/places/region", id],
    enabled: !!id,
    queryFn: async () => {
      const res = await fetch(`/api/places/region/${id}`);
      if (!res.ok) return [] as Place[];
      return (await res.json()) as Place[];
    }
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        {regionLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-12 w-1/3" />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-64 rounded-md" />
          </div>
        ) : region ? (
          <div className="max-w-4xl mx-auto bg-card rounded-2xl border border-card-border overflow-hidden">
            {region.imageUrl && (
              <div className="aspect-video bg-muted overflow-hidden">
                <img src={region.imageUrl} alt={region.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              </div>
            )}

            <div className="p-6">
              <h1 className="text-2xl font-serif font-bold text-foreground mb-1">{region.name}</h1>
              <p className="text-sm text-muted-foreground mb-4">{region.nameArabic}</p>

              <div className="mb-6">
                <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                  <Compass className="h-4 w-4 text-primary" /> About this region
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{region.description}</p>
              </div>

              {region.highlights && region.highlights.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-foreground mb-2">Highlights</h4>
                  <div className="flex gap-2 flex-wrap">
                    {region.highlights.map((h, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">{h}</Badge>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" /> Places to visit
                </h4>

                {placesLoading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-16 rounded-md" />
                    <Skeleton className="h-16 rounded-md" />
                  </div>
                ) : (
                  <div className="space-y-3">
                    {places.map(p => (
                      <div key={p.id} className="p-3 bg-muted/50 rounded-md border border-border">
                        <div className="flex items-center justify-between">
                          <div>
                            <h5 className="font-medium text-sm text-foreground">{p.name}</h5>
                            <p className="text-xs text-muted-foreground">{p.description}</p>
                          </div>
                          <Button variant="ghost" size="sm">View</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center text-muted-foreground">Region not found.</div>
        )}
      </div>
    </div>
  );
}
