import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Search, MapPin, Phone, Clock, ChevronRight } from 'lucide-react';
import { useSearchGarages } from '../hooks/useQueries';
import { formatDistance } from '../lib/distance';
import type { Coordinate } from '../backend';

export default function FindGaragesPage() {
  const navigate = useNavigate();
  const [location, setLocation] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  const coordinates: Coordinate | null =
    latitude && longitude
      ? { latitude: parseFloat(latitude), longitude: parseFloat(longitude) }
      : null;

  const { data: garages, isLoading, refetch } = useSearchGarages(
    location,
    searchTerm || null,
    coordinates,
    hasSearched
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (location.trim()) {
      setHasSearched(true);
      refetch();
    }
  };

  return (
    <div className="container py-8 max-w-6xl">
      {/* Hero Section */}
      {!hasSearched && (
        <div className="mb-12 text-center">
          <div className="mb-6 flex justify-center">
            <img
              src="/assets/generated/garage-guide-hero-illustration.dim_1600x900.png"
              alt="Find your perfect garage"
              className="w-full max-w-2xl h-auto rounded-lg shadow-soft"
            />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-balance">
            Find Your Perfect Garage
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-balance">
            Locate trusted garages near you and book services with ease
          </p>
        </div>
      )}

      {/* Search Form */}
      <div className="bg-card border border-border rounded-lg p-6 shadow-soft mb-8">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="location" className="block text-sm font-medium mb-2">
                City or Postcode <span className="text-destructive">*</span>
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  id="location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., London, EC1A 1AA"
                  className="w-full pl-10 pr-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="searchTerm" className="block text-sm font-medium mb-2">
                Search (optional)
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  id="searchTerm"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Garage name or service"
                  className="w-full pl-10 pr-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="latitude" className="block text-sm font-medium mb-2">
                Latitude (optional)
              </label>
              <input
                id="latitude"
                type="number"
                step="any"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder="e.g., 51.5074"
                className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div>
              <label htmlFor="longitude" className="block text-sm font-medium mb-2">
                Longitude (optional)
              </label>
              <input
                id="longitude"
                type="number"
                step="any"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                placeholder="e.g., -0.1278"
                className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full md:w-auto px-6 py-2.5 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Searching...' : 'Search Garages'}
          </button>
        </form>
      </div>

      {/* Results */}
      {hasSearched && (
        <div>
          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
              <p className="mt-4 text-muted-foreground">Searching for garages...</p>
            </div>
          ) : garages && garages.length > 0 ? (
            <div>
              <h2 className="text-2xl font-bold mb-6">
                Found {garages.length} {garages.length === 1 ? 'Garage' : 'Garages'}
              </h2>
              <div className="grid gap-4">
                {garages.map(([garage, distance]) => (
                  <div
                    key={Number(garage.id)}
                    className="bg-card border border-border rounded-lg p-6 hover:shadow-soft transition-shadow cursor-pointer"
                    onClick={() => navigate({ to: '/garage/$garageId', params: { garageId: String(garage.id) } })}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold mb-2">{garage.name}</h3>
                        <div className="space-y-2 text-sm text-muted-foreground">
                          <div className="flex items-start gap-2">
                            <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                            <span>
                              {garage.address}, {garage.city} {garage.postcode}
                            </span>
                          </div>
                          {garage.phone && (
                            <div className="flex items-center gap-2">
                              <Phone className="h-4 w-4 flex-shrink-0" />
                              <span>{garage.phone}</span>
                            </div>
                          )}
                          {garage.openingHours.length > 0 && (
                            <div className="flex items-start gap-2">
                              <Clock className="h-4 w-4 mt-0.5 flex-shrink-0" />
                              <span>{garage.openingHours[0]}</span>
                            </div>
                          )}
                          {coordinates && distance > 0 && (
                            <div className="flex items-center gap-2 text-primary font-medium">
                              <MapPin className="h-4 w-4 flex-shrink-0" />
                              <span>{formatDistance(distance)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="h-6 w-6 text-muted-foreground flex-shrink-0" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <img
                src="/assets/generated/garage-guide-pin-wrench-icon.dim_256x256.png"
                alt="No garages found"
                className="w-24 h-24 mx-auto mb-4 opacity-50"
              />
              <h3 className="text-xl font-semibold mb-2">No Garages Found</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                We couldn't find any garages matching your search. Try adjusting your location or search
                terms.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
