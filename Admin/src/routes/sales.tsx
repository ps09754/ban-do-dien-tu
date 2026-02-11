import { createRoute } from '@tanstack/react-router';
import { Typography } from '@mui/material';
import React, { Suspense } from 'react';
import SuspenseLoader from '@/shared/components/SuspenseLoader';
import { rootRoute } from '@/routes/__root';

const SaleManager = React.lazy(() => import('@/features/sales/components/SaleManager'));

const SalesPage = (): JSX.Element => {
  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Bán hàng
      </Typography>
      <Suspense fallback={<SuspenseLoader label="Đang tải bán hàng" />}>
        <SaleManager />
      </Suspense>
    </div>
  );
};

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/sales',
  component: SalesPage
});
