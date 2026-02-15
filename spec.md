# Specification

## Summary
**Goal:** Build the initial Garage Guide web app to search for nearby garages via user-provided location input, view garage details/services, and create/view service bookings, with a consistent automotive-themed UI and embedded brand imagery.

**Planned changes:**
- Create the core UI shell with navigation and routes for Find Garages, Garage Details, Book Service, and My Bookings/Booking History (all text in English).
- Implement garage discovery with inputs for city/postcode or latitude/longitude plus optional query; display results with distance (when coordinates provided) and appropriate sorting/empty state.
- Implement Garage Details view showing key info (name, address, hours, contact) and services list, with a clear “Book a service” call-to-action.
- Implement booking flow: select service, enter preferred date/time, vehicle info, contact info, optional notes, review, submit; show confirmation with booking reference.
- Add My Bookings/Booking History page showing previously created bookings and statuses, scoped to session if unauthenticated.
- Backend: add models/APIs for garages, services, and bookings; seed at least 5 garages with at least 3 services each; support search/list, details, create booking, and booking retrieval/listing (including distance data when applicable).
- Apply a consistent automotive/service-oriented visual theme (avoid blue/purple as primary colors) with responsive layout.
- Add and reference generated brand images from `frontend/public/assets/generated` (e.g., header logo and hero/empty-state illustration).

**User-visible outcome:** Users can search for garages by entering a city/postcode or coordinates, view a garage’s details and services, book a service and receive a booking reference, and review past bookings and their statuses in a themed Garage Guide interface.
