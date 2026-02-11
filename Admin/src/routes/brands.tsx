import { createRoute } from '@tanstack/react-router';
import { Typography } from '@mui/material';
import React, { Suspense } from 'react';
import SuspenseLoader from '@/shared/components/SuspenseLoader';
import { rootRoute } from '@/routes/__root';

const BrandManager = React.lazy(() => import('@/features/brands/components/BrandManager'));

const BrandsPage = (): JSX.Element => {
  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Thương hiệu
      </Typography>
      <Suspense fallback={<SuspenseLoader label="Đang tải thương hiệu" />}>
        <BrandManager />
      </Suspense>
    </div>
  );
};

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/brands',
  component: BrandsPage
});
