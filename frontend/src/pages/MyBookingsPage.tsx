import { useNavigate } from '@tanstack/react-router';
import { Calendar, MapPin, Wrench, ChevronRight } from 'lucide-react';
import { useBookingsList } from '../hooks/useQueries';
import { getSessionBookings } from '../lib/sessionBookings';
import { formatTimeForDisplay } from '../lib/time';

export default function MyBookingsPage() {
  const navigate = useNavigate();
  const sessionBookingIds = getSessionBookings();
  const { data: bookingsData, isLoading } = useBookingsList(sessionBookingIds);

  if (isLoading) {
    return (
      <div className="container py-8 max-w-4xl">
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading your bookings...</p>
        </div>
      </div>
    );
  }

  const bookings = bookingsData || [];

  const statusColors = {
    pending: 'bg-chart-4/10 text-chart-4 border-chart-4/20',
    confirmed: 'bg-chart-2/10 text-chart-2 border-chart-2/20',
    cancelled: 'bg-destructive/10 text-destructive border-destructive/20',
  };

  return (
    <div className="container py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">My Bookings</h1>
        <p className="text-muted-foreground">View and manage your service bookings</p>
      </div>

      {bookings.length === 0 ? (
        <div className="text-center py-12">
          <img
            src="/assets/generated/garage-guide-pin-wrench-icon.dim_256x256.png"
            alt="No bookings"
            className="w-24 h-24 mx-auto mb-4 opacity-50"
          />
          <h3 className="text-xl font-semibold mb-2">No Bookings Yet</h3>
          <p className="text-muted-foreground max-w-md mx-auto mb-6">
            You haven't made any bookings yet. Find a garage near you and book your first service!
          </p>
          <button
            onClick={() => navigate({ to: '/' })}
            className="px-6 py-2.5 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary/90 transition-colors"
          >
            Find Garages
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {bookings.map(({ booking, garage, service }) => (
            <div
              key={Number(booking.id)}
              className="bg-card border border-border rounded-lg p-6 hover:shadow-soft transition-shadow cursor-pointer"
              onClick={() =>
                navigate({ to: '/confirmation/$bookingId', params: { bookingId: String(booking.id) } })
              }
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-sm font-mono text-muted-foreground">
                      #{String(booking.id).padStart(6, '0')}
                    </span>
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium border ${
                        statusColors[booking.status]
                      }`}
                    >
                      {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold">{garage?.name || 'Unknown Garage'}</h3>
                </div>
                <ChevronRight className="h-6 w-6 text-muted-foreground flex-shrink-0" />
              </div>

              <div className="space-y-2 text-sm">
                {garage && (
                  <div className="flex items-start gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>
                      {garage.address}, {garage.city}
                    </span>
                  </div>
                )}
                {service && (
                  <div className="flex items-start gap-2 text-muted-foreground">
                    <Wrench className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>{service.name}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4 flex-shrink-0" />
                  <span>{formatTimeForDisplay(booking.preferredTime)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
