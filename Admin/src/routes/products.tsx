import { createRoute } from '@tanstack/react-router';
import { Typography } from '@mui/material';
import React, { Suspense } from 'react';
import SuspenseLoader from '@/shared/components/SuspenseLoader';
import { rootRoute } from '@/routes/__root';

const ProductManager = React.lazy(() => import('@/features/products/components/ProductManager'));

const ProductsPage = (): JSX.Element => {
  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Sản phẩm
      </Typography>
      <Suspense fallback={<SuspenseLoader label="Đang tải sản phẩm" />}>
        <ProductManager />
      </Suspense>
    </div>
  );
};

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/products',
  component: ProductsPage
});
