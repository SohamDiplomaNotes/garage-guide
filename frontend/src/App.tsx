import { createRouter, createRoute, createRootRoute, RouterProvider, Outlet } from '@tanstack/react-router';
import AppLayout from './components/AppLayout';
import FindGaragesPage from './pages/FindGaragesPage';
import GarageDetailsPage from './pages/GarageDetailsPage';
import BookServicePage from './pages/BookServicePage';
import MyBookingsPage from './pages/MyBookingsPage';
import BookingConfirmationPage from './pages/BookingConfirmationPage';

const rootRoute = createRootRoute({
  component: () => (
    <AppLayout>
      <Outlet />
    </AppLayout>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: FindGaragesPage,
});

const garageDetailsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/garage/$garageId',
  component: GarageDetailsPage,
});

const bookServiceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/book/$garageId',
  component: BookServicePage,
  validateSearch: (search: Record<string, unknown>): { serviceId?: string } => {
    return {
      serviceId: typeof search.serviceId === 'string' ? search.serviceId : undefined,
    };
  },
});

const myBookingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/bookings',
  component: MyBookingsPage,
});

const bookingConfirmationRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/confirmation/$bookingId',
  component: BookingConfirmationPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  garageDetailsRoute,
  bookServiceRoute,
  myBookingsRoute,
  bookingConfirmationRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
