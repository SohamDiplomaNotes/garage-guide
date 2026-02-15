import { useNavigate, useParams } from '@tanstack/react-router';
import { MapPin, Phone, Clock, ChevronLeft, Wrench } from 'lucide-react';
import { useGarageDetails } from '../hooks/useQueries';

export default function GarageDetailsPage() {
  const { garageId } = useParams({ from: '/garage/$garageId' });
  const navigate = useNavigate();
  const { data: garage, isLoading, error } = useGarageDetails(BigInt(garageId));

  if (isLoading) {
    return (
      <div className="container py-8 max-w-4xl">
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading garage details...</p>
        </div>
      </div>
    );
  }

  if (error || !garage) {
    return (
      <div className="container py-8 max-w-4xl">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold mb-2">Garage Not Found</h2>
          <p className="text-muted-foreground mb-6">
            The garage you're looking for doesn't exist or has been removed.
          </p>
          <button
            onClick={() => navigate({ to: '/' })}
            className="px-6 py-2.5 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary/90 transition-colors"
          >
            Back to Search
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8 max-w-4xl">
      {/* Back Button */}
      <button
        onClick={() => navigate({ to: '/' })}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to Search
      </button>

      {/* Garage Header */}
      <div className="bg-card border border-border rounded-lg p-6 mb-6 shadow-soft">
        <h1 className="text-3xl font-bold mb-4">{garage.name}</h1>
        <div className="space-y-3 text-muted-foreground">
          <div className="flex items-start gap-3">
            <MapPin className="h-5 w-5 mt-0.5 flex-shrink-0 text-primary" />
            <span>
              {garage.address}, {garage.city} {garage.postcode}
            </span>
          </div>
          {garage.phone && (
            <div className="flex items-center gap-3">
              <Phone className="h-5 w-5 flex-shrink-0 text-primary" />
              <a href={`tel:${garage.phone}`} className="hover:text-foreground transition-colors">
                {garage.phone}
              </a>
            </div>
          )}
          {garage.openingHours.length > 0 && (
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 mt-0.5 flex-shrink-0 text-primary" />
              <div className="space-y-1">
                {garage.openingHours.map((hours, index) => (
                  <div key={index}>{hours}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Services */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-4">Available Services</h2>
        {garage.services.length > 0 ? (
          <div className="grid gap-4">
            {garage.services.map((service) => (
              <div
                key={Number(service.id)}
                className="bg-card border border-border rounded-lg p-6 hover:shadow-soft transition-shadow"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-start gap-3 flex-1">
                    <Wrench className="h-5 w-5 mt-0.5 flex-shrink-0 text-primary" />
                    <div>
                      <h3 className="text-lg font-semibold mb-1">{service.name}</h3>
                      <p className="text-sm text-muted-foreground">{service.description}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 pt-3 border-t border-border">
                  <div className="flex items-center gap-4 text-sm">
                    <span className="font-semibold text-primary">£{service.price.toFixed(2)}</span>
                    <span className="text-muted-foreground">
                      {Number(service.durationMinutes)} mins
                    </span>
                  </div>
                  <button
                    onClick={() =>
                      navigate({
                        to: '/book/$garageId',
                        params: { garageId: String(garage.id) },
                        search: { serviceId: String(service.id) },
                      })
                    }
                    className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:bg-primary/90 transition-colors"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            No services available at this garage.
          </div>
        )}
      </div>

      {/* Primary CTA */}
      <div className="bg-muted/50 border border-border rounded-lg p-6 text-center">
        <h3 className="text-lg font-semibold mb-2">Ready to book a service?</h3>
        <p className="text-muted-foreground mb-4">
          Choose a service above or start your booking now
        </p>
        <button
          onClick={() => navigate({ to: '/book/$garageId', params: { garageId: String(garage.id) } })}
          className="px-6 py-2.5 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary/90 transition-colors"
        >
          Book a Service
        </button>
      </div>
    </div>
  );
}
