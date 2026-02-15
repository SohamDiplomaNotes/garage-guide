import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Coordinate, Garage, Booking, Service } from '../backend';

export function useSearchGarages(
  cityOrPostcode: string,
  searchTerm: string | null,
  currentCoordinates: Coordinate | null,
  enabled: boolean = true
) {
  const { actor, isFetching } = useActor();

  return useQuery<Array<[Garage, number]>>({
    queryKey: ['garages', cityOrPostcode, searchTerm, currentCoordinates],
    queryFn: async () => {
      if (!actor) return [];
      return actor.searchGaragesByLocation(cityOrPostcode, searchTerm, currentCoordinates);
    },
    enabled: !!actor && !isFetching && enabled && !!cityOrPostcode,
  });
}

export function useGarageDetails(garageId: bigint, enabled: boolean = true) {
  const { actor, isFetching } = useActor();

  return useQuery<Garage>({
    queryKey: ['garage', garageId.toString()],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.getGarageDetails(garageId);
    },
    enabled: !!actor && !isFetching && enabled,
  });
}

export function useCreateBooking() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      garageId: bigint;
      serviceId: bigint;
      customerName: string;
      customerPhone: string;
      vehicleInfo: string;
      preferredTime: bigint;
      notes: string | null;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.createBooking(
        params.garageId,
        params.serviceId,
        params.customerName,
        params.customerPhone,
        params.vehicleInfo,
        params.preferredTime,
        params.notes
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

export function useBooking(bookingId: bigint) {
  const { actor, isFetching } = useActor();

  return useQuery<Booking>({
    queryKey: ['booking', bookingId.toString()],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.getBooking(bookingId);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useBookingsList(bookingIds: number[]) {
  const { actor, isFetching } = useActor();

  return useQuery<Array<{ booking: Booking; garage: Garage | null; service: Service | null }>>({
    queryKey: ['bookings', 'list', bookingIds],
    queryFn: async () => {
      if (!actor) return [];

      const bookingsData = await Promise.all(
        bookingIds.map(async (id) => {
          try {
            const booking = await actor.getBooking(BigInt(id));
            let garage: Garage | null = null;
            let service: Service | null = null;

            try {
              garage = await actor.getGarageDetails(booking.garageId);
              service = garage.services.find((s) => s.id === booking.serviceId) || null;
            } catch (error) {
              console.error('Failed to fetch garage details:', error);
            }

            return { booking, garage, service };
          } catch (error) {
            console.error(`Failed to fetch booking ${id}:`, error);
            return null;
          }
        })
      );

      return bookingsData.filter((item): item is { booking: Booking; garage: Garage | null; service: Service | null } => item !== null);
    },
    enabled: !!actor && !isFetching && bookingIds.length > 0,
  });
}
