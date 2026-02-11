import { createRouter } from '@tanstack/react-router';
import { rootRoute } from '@/routes/__root';
import { Route as IndexRoute } from '@/routes/index';
import { Route as ProductsRoute } from '@/routes/products';
import { Route as ProductDetailRoute } from '@/routes/product-detail';
import { Route as CartRoute } from '@/routes/cart';
import { Route as PromotionsRoute } from '@/routes/promotions';
import { Route as EventsRoute } from '@/routes/events';

const routeTree = rootRoute.addChildren([
  IndexRoute,
  ProductsRoute,
  ProductDetailRoute,
  CartRoute,
  PromotionsRoute,
  EventsRoute
]);

export const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
