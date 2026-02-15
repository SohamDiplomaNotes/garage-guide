import { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearch } from '@tanstack/react-router';
import { ChevronLeft, Calendar, User, Phone, Car, FileText } from 'lucide-react';
import { useGarageDetails, useCreateBooking } from '../hooks/useQueries';
import { formatTimeForDisplay, parseTimeFromInput } from '../lib/time';
import { addBookingToSession } from '../lib/sessionBookings';

export default function BookServicePage() {
  const { garageId } = useParams({ from: '/book/$garageId' });
  const search = useSearch({ from: '/book/$garageId' });
  const navigate = useNavigate();
  const { data: garage, isLoading: garageLoading } = useGarageDetails(BigInt(garageId));
  const createBookingMutation = useCreateBooking();

  const preselectedServiceId = search.serviceId ? BigInt(search.serviceId) : null;

  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [vehicleInfo, setVehicleInfo] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (preselectedServiceId && garage) {
      setSelectedServiceId(String(preselectedServiceId));
    }
  }, [preselectedServiceId, garage]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!selectedServiceId) newErrors.selectedServiceId = 'Please select a service';
    if (!customerName.trim()) newErrors.customerName = 'Name is required';
    if (!customerPhone.trim()) newErrors.customerPhone = 'Phone number is required';
    if (!vehicleInfo.trim()) newErrors.vehicleInfo = 'Vehicle information is required';
    if (!preferredDate) newErrors.preferredDate = 'Preferred date is required';
    if (!preferredTime) newErrors.preferredTime = 'Preferred time is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm() || !garage) return;

    try {
      const preferredDateTime = parseTimeFromInput(preferredDate, preferredTime);

      const bookingId = await createBookingMutation.mutateAsync({
        garageId: BigInt(garageId),
        serviceId: BigInt(selectedServiceId),
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        vehicleInfo: vehicleInfo.trim(),
        preferredTime: preferredDateTime,
        notes: notes.trim() || null,
      });

      // Store booking ID in session
      addBookingToSession(Number(bookingId));

      // Navigate to confirmation
      navigate({ to: '/confirmation/$bookingId', params: { bookingId: String(bookingId) } });
    } catch (error) {
      console.error('Booking failed:', error);
      setErrors({ submit: 'Failed to create booking. Please try again.' });
    }
  };

  if (garageLoading) {
    return (
      <div className="container py-8 max-w-3xl">
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!garage) {
    return (
      <div className="container py-8 max-w-3xl">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold mb-2">Garage Not Found</h2>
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

  const selectedService = garage.services.find((s) => String(s.id) === selectedServiceId);

  return (
    <div className="container py-8 max-w-3xl">
      {/* Back Button */}
      <button
        onClick={() => navigate({ to: '/garage/$garageId', params: { garageId } })}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to Garage Details
      </button>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Book a Service</h1>
        <p className="text-muted-foreground">at {garage.name}</p>
      </div>

      {/* Booking Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Service Selection */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Select Service</h2>
          <div className="space-y-3">
            {garage.services.map((service) => (
              <label
                key={Number(service.id)}
                className={`flex items-start gap-3 p-4 border rounded-md cursor-pointer transition-colors ${
                  selectedServiceId === String(service.id)
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <input
                  type="radio"
                  name="service"
                  value={String(service.id)}
                  checked={selectedServiceId === String(service.id)}
                  onChange={(e) => {
                    setSelectedServiceId(e.target.value);
                    setErrors((prev) => ({ ...prev, selectedServiceId: '' }));
                  }}
                  className="mt-1"
                />
                <div className="flex-1">
                  <div className="font-medium">{service.name}</div>
                  <div className="text-sm text-muted-foreground">{service.description}</div>
                  <div className="flex items-center gap-4 mt-2 text-sm">
                    <span className="font-semibold text-primary">£{service.price.toFixed(2)}</span>
                    <span className="text-muted-foreground">
                      {Number(service.durationMinutes)} mins
                    </span>
                  </div>
                </div>
              </label>
            ))}
          </div>
          {errors.selectedServiceId && (
            <p className="text-sm text-destructive mt-2">{errors.selectedServiceId}</p>
          )}
        </div>

        {/* Customer Details */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Your Details</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="customerName" className="block text-sm font-medium mb-2">
                <User className="inline h-4 w-4 mr-2" />
                Full Name <span className="text-destructive">*</span>
              </label>
              <input
                id="customerName"
                type="text"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  setErrors((prev) => ({ ...prev, customerName: '' }));
                }}
                className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="John Smith"
              />
              {errors.customerName && (
                <p className="text-sm text-destructive mt-1">{errors.customerName}</p>
              )}
            </div>

            <div>
              <label htmlFor="customerPhone" className="block text-sm font-medium mb-2">
                <Phone className="inline h-4 w-4 mr-2" />
                Phone Number <span className="text-destructive">*</span>
              </label>
              <input
                id="customerPhone"
                type="tel"
                value={customerPhone}
                onChange={(e) => {
                  setCustomerPhone(e.target.value);
                  setErrors((prev) => ({ ...prev, customerPhone: '' }));
                }}
                className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="07123 456789"
              />
              {errors.customerPhone && (
                <p className="text-sm text-destructive mt-1">{errors.customerPhone}</p>
              )}
            </div>

            <div>
              <label htmlFor="vehicleInfo" className="block text-sm font-medium mb-2">
                <Car className="inline h-4 w-4 mr-2" />
                Vehicle Information <span className="text-destructive">*</span>
              </label>
              <input
                id="vehicleInfo"
                type="text"
                value={vehicleInfo}
                onChange={(e) => {
                  setVehicleInfo(e.target.value);
                  setErrors((prev) => ({ ...prev, vehicleInfo: '' }));
                }}
                className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="e.g., 2020 Toyota Corolla, Reg: AB12 CDE"
              />
              {errors.vehicleInfo && (
                <p className="text-sm text-destructive mt-1">{errors.vehicleInfo}</p>
              )}
            </div>
          </div>
        </div>

        {/* Booking Details */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Preferred Date & Time</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="preferredDate" className="block text-sm font-medium mb-2">
                <Calendar className="inline h-4 w-4 mr-2" />
                Date <span className="text-destructive">*</span>
              </label>
              <input
                id="preferredDate"
                type="date"
                value={preferredDate}
                onChange={(e) => {
                  setPreferredDate(e.target.value);
                  setErrors((prev) => ({ ...prev, preferredDate: '' }));
                }}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
              {errors.preferredDate && (
                <p className="text-sm text-destructive mt-1">{errors.preferredDate}</p>
              )}
            </div>

            <div>
              <label htmlFor="preferredTime" className="block text-sm font-medium mb-2">
                Time <span className="text-destructive">*</span>
              </label>
              <input
                id="preferredTime"
                type="time"
                value={preferredTime}
                onChange={(e) => {
                  setPreferredTime(e.target.value);
                  setErrors((prev) => ({ ...prev, preferredTime: '' }));
                }}
                className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
              {errors.preferredTime && (
                <p className="text-sm text-destructive mt-1">{errors.preferredTime}</p>
              )}
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="notes" className="block text-sm font-medium mb-2">
              <FileText className="inline h-4 w-4 mr-2" />
              Additional Notes (optional)
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              placeholder="Any special requirements or information..."
            />
          </div>
        </div>

        {/* Review & Submit */}
        {selectedService && (
          <div className="bg-muted/50 border border-border rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Booking Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Service:</span>
                <span className="font-medium">{selectedService.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Price:</span>
                <span className="font-medium">£{selectedService.price.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Duration:</span>
                <span className="font-medium">{Number(selectedService.durationMinutes)} minutes</span>
              </div>
            </div>
          </div>
        )}

        {errors.submit && (
          <div className="bg-destructive/10 border border-destructive text-destructive rounded-lg p-4 text-sm">
            {errors.submit}
          </div>
        )}

        <button
          type="submit"
          disabled={createBookingMutation.isPending}
          className="w-full px-6 py-3 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {createBookingMutation.isPending ? 'Creating Booking...' : 'Confirm Booking'}
        </button>
      </form>
    </div>
  );
}
