const STORAGE_KEY = 'garage_guide_bookings';

export function getSessionBookings(): number[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const bookings = JSON.parse(stored);
    return Array.isArray(bookings) ? bookings : [];
  } catch (error) {
    console.error('Failed to read session bookings:', error);
    return [];
  }
}

export function addBookingToSession(bookingId: number): void {
  try {
    const bookings = getSessionBookings();
    if (!bookings.includes(bookingId)) {
      bookings.push(bookingId);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    }
  } catch (error) {
    console.error('Failed to save booking to session:', error);
  }
}

export function removeBookingFromSession(bookingId: number): void {
  try {
    const bookings = getSessionBookings();
    const filtered = bookings.filter((id) => id !== bookingId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Failed to remove booking from session:', error);
  }
}
