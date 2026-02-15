import { useNavigate, useParams } from '@tanstack/react-router';
import { CheckCircle, Calendar, MapPin, Wrench, User, Phone, Car, ChevronRight } from 'lucide-react';
import { useBooking, useGarageDetails } from '../hooks/useQueries';
import { formatTimeForDisplay } from '../lib/time';

export default function BookingConfirmationPage() {
  const { bookingId } = useParams({ from: '/confirmation/$bookingId' });
  const navigate = useNavigate();
  const { data: booking, isLoading: bookingLoading } = useBooking(BigInt(bookingId));
  const { data: garage, isLoading: garageLoading } = useGarageDetails(
    booking ? booking.garageId : BigInt(0),
    !!booking
  );

  const isLoading = bookingLoading || garageLoading;

  if (isLoading) {
    return (
      <div className="container py-8 max-w-3xl">
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading booking details...</p>
        </div>
      </div>
    );
  }

  if (!booking || !garage) {
    return (
      <div className="container py-8 max-w-3xl">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold mb-2">Booking Not Found</h2>
          <p className="text-muted-foreground mb-6">
            The booking you're looking for doesn't exist or has been removed.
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

  const service = garage.services.find((s) => s.id === booking.serviceId);
  const statusColors = {
    pending: 'bg-chart-4/10 text-chart-4 border-chart-4/20',
    confirmed: 'bg-chart-2/10 text-chart-2 border-chart-2/20',
    cancelled: 'bg-destructive/10 text-destructive border-destructive/20',
  };

  return (
    <div className="container py-8 max-w-3xl">
      {/* Success Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
          <CheckCircle className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-3xl font-bold mb-2">Booking Confirmed!</h1>
        <p className="text-muted-foreground">
          Your service has been booked successfully. We'll see you soon!
        </p>
      </div>

      {/* Booking Reference */}
      <div className="bg-card border border-border rounded-lg p-6 mb-6 shadow-soft">
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-2">Booking Reference</p>
          <p className="text-2xl font-bold font-mono">#{String(booking.id).padStart(6, '0')}</p>
          <div className="mt-4">
            <span
              className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${
                statusColors[booking.status]
              }`}
            >
              {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
            </span>
          </div>
        </div>
      </div>

      {/* Booking Details */}
      <div className="bg-card border border-border rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Booking Details</h2>
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <MapPin className="h-5 w-5 mt-0.5 flex-shrink-0 text-primary" />
            <div>
              <p className="font-medium">{garage.name}</p>
              <p className="text-sm text-muted-foreground">
                {garage.address}, {garage.city} {garage.postcode}
              </p>
              {garage.phone && (
                <p className="text-sm text-muted-foreground mt-1">
                  <Phone className="inline h-3 w-3 mr-1" />
                  {garage.phone}
                </p>
              )}
            </div>
          </div>

          {service && (
            <div className="flex items-start gap-3">
              <Wrench className="h-5 w-5 mt-0.5 flex-shrink-0 text-primary" />
              <div>
                <p className="font-medium">{service.name}</p>
                <p className="text-sm text-muted-foreground">{service.description}</p>
                <div className="flex items-center gap-4 mt-1 text-sm">
                  <span className="font-semibold text-primary">£{service.price.toFixed(2)}</span>
                  <span className="text-muted-foreground">
                    {Number(service.durationMinutes)} mins
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-start gap-3">
            <Calendar className="h-5 w-5 mt-0.5 flex-shrink-0 text-primary" />
            <div>
              <p className="font-medium">Preferred Date & Time</p>
              <p className="text-sm text-muted-foreground">
                {formatTimeForDisplay(booking.preferredTime)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Details */}
      <div className="bg-card border border-border rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Your Details</h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <User className="h-5 w-5 flex-shrink-0 text-primary" />
            <span>{booking.customerName}</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="h-5 w-5 flex-shrink-0 text-primary" />
            <span>{booking.customerPhone}</span>
          </div>
          <div className="flex items-center gap-3">
            <Car className="h-5 w-5 flex-shrink-0 text-primary" />
            <span>{booking.vehicleInfo}</span>
          </div>
          {booking.notes && (
            <div className="pt-3 border-t border-border">
              <p className="text-sm font-medium mb-1">Additional Notes:</p>
              <p className="text-sm text-muted-foreground">{booking.notes}</p>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={() => navigate({ to: '/bookings' })}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary/90 transition-colors"
        >
          View All Bookings
          <ChevronRight className="h-4 w-4" />
        </button>
        <button
          onClick={() => navigate({ to: '/' })}
          className="flex-1 px-6 py-3 border border-border bg-card text-foreground font-medium rounded-md hover:bg-muted transition-colors"
        >
          Book Another Service
        </button>
      </div>
    </div>
  );
}
