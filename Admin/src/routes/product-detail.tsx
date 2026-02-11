import { createRoute } from '@tanstack/react-router';
import React, { Suspense } from 'react';
import { rootRoute } from '@/routes/__root';
import SuspenseLoader from '@/shared/components/SuspenseLoader';

const ProductDetail = React.lazy(() => import('@/features/products/components/ProductDetail'));

const ProductDetailPage = (): JSX.Element => {
  const { productId } = Route.useParams();

  return (
    <Suspense fallback={<SuspenseLoader label="Đang tải sản phẩm" />}>
      <ProductDetail productId={productId} />
    </Suspense>
  );
};

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/products/$productId',
  component: ProductDetailPage
});
