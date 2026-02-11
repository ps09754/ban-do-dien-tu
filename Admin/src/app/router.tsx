import { createRouter } from '@tanstack/react-router';
import { rootRoute } from '@/routes/__root';
import { Route as IndexRoute } from '@/routes/index';
import { Route as ProductsRoute } from '@/routes/products';
import { Route as ProductDetailRoute } from '@/routes/product-detail';
import { Route as CategoriesRoute } from '@/routes/categories';
import { Route as PurchasesRoute } from '@/routes/purchases';
import { Route as SalesRoute } from '@/routes/sales';
import { Route as FinanceRoute } from '@/routes/finance';
import { Route as PromotionsRoute } from '@/routes/promotions';
import { Route as EventsRoute } from '@/routes/events';
import { Route as ReportsRoute } from '@/routes/reports';
import { Route as BannersRoute } from '@/routes/banners';
import { Route as BrandsRoute } from '@/routes/brands';
import { Route as NewsRoute } from '@/routes/news';

const routeTree = rootRoute.addChildren([
  IndexRoute,
  ProductsRoute,
  ProductDetailRoute,
  CategoriesRoute,
  PurchasesRoute,
  SalesRoute,
  FinanceRoute,
  PromotionsRoute,
  EventsRoute,
  ReportsRoute,
  BannersRoute,
  BrandsRoute,
  NewsRoute
]);

export const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
