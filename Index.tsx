import { useState, useCallback, useRef } from "react";
import { MapPin, Globe } from "lucide-react";
import SearchBar from "@/components/SearchBar";
import CategoryFilter from "@/components/CategoryFilter";
import LocationCard from "@/components/LocationCard";
import MapView from "@/components/MapView";
import { searchPlaces } from "@/lib/nominatim";
import { LocationCategory, LocationResult } from "@/types/location";

const Index = () => {
  const [locations, setLocations] = useState<LocationResult[]>([]);
  const [filteredLocations, setFilteredLocations] = useState<LocationResult[]>([]);
  const [category, setCategory] = useState<LocationCategory>("all");
  const [isLoading, setIsLoading] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [center, setCenter] = useState<[number, number]>([20, 0]);
  const [zoom, setZoom] = useState(3);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = useCallback(
    async (query: string) => {
      setIsLoading(true);
      setHasSearched(true);
      try {
        const results = await searchPlaces(query, category);
        setLocations(results);
        applyFilter(results, category);
        if (results.length > 0) {
          setCenter([results[0].lat, results[0].lon]);
          setZoom(results.length === 1 ? 15 : 12);
          setActiveId(results[0].id);
        }
      } catch (err) {
        console.error("Search failed:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [category]
  );

  const applyFilter = (locs: LocationResult[], cat: LocationCategory) => {
    if (cat === "all") {
      setFilteredLocations(locs);
    } else {
      setFilteredLocations(locs.filter((l) => l.category === cat));
    }
  };

  const handleCategoryChange = (cat: LocationCategory) => {
    setCategory(cat);
    applyFilter(locations, cat);
  };

  const handleMarkerClick = (id: string) => {
    setActiveId(id);
    const loc = locations.find((l) => l.id === id);
    if (loc) setCenter([loc.lat, loc.lon]);
  };

  const handleCardClick = (loc: LocationResult) => {
    setActiveId(loc.id);
    setCenter([loc.lat, loc.lon]);
    setZoom(15);
  };

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-background">
      {/* Sidebar */}
      <div className="w-[420px] flex-shrink-0 flex flex-col h-full border-r border-border bg-background z-10">
        {/* Header */}
        <div className="p-5 pb-4 border-b border-border">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2.5 rounded-xl bg-primary">
              <Globe className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-display tracking-tight">
                LocateX
              </h1>
              <p className="text-xs text-muted-foreground">
                Find any place worldwide
              </p>
            </div>
          </div>

          <SearchBar onSearch={handleSearch} isLoading={isLoading} />

          <div className="mt-4">
            <CategoryFilter active={category} onChange={handleCategoryChange} />
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {!hasSearched ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-6">
              <div className="p-4 rounded-2xl bg-muted mb-4">
                <MapPin className="h-10 w-10 text-muted-foreground" />
              </div>
              <h2 className="font-display font-semibold text-lg text-foreground">
                Explore the world
              </h2>
              <p className="text-sm text-muted-foreground mt-2 max-w-[280px]">
                Search for hostels, hospitals, or any place across the globe
              </p>
            </div>
          ) : filteredLocations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-6">
              <p className="text-sm text-muted-foreground">
                No results found. Try a different search.
              </p>
            </div>
          ) : (
            <>
              <p className="text-xs text-muted-foreground font-medium px-1 mb-2">
                {filteredLocations.length} result
                {filteredLocations.length !== 1 ? "s" : ""} found
              </p>
              {filteredLocations.map((loc) => (
                <LocationCard
                  key={loc.id}
                  location={loc}
                  isActive={activeId === loc.id}
                  onClick={() => handleCardClick(loc)}
                />
              ))}
            </>
          )}
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        <MapView
          locations={filteredLocations}
          center={center}
          zoom={zoom}
          activeId={activeId}
          onMarkerClick={handleMarkerClick}
        />
      </div>
    </div>
  );
};

export default Index;
