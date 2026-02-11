import { createRoute } from '@tanstack/react-router';
import { Typography } from '@mui/material';
import React, { Suspense } from 'react';
import SuspenseLoader from '@/shared/components/SuspenseLoader';
import { rootRoute } from '@/routes/__root';

const PurchaseManager = React.lazy(() => import('@/features/purchases/components/PurchaseManager'));

const PurchasesPage = (): JSX.Element => {
  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Nhập hàng
      </Typography>
      <Suspense fallback={<SuspenseLoader label="Đang tải nhập hàng" />}>
        <PurchaseManager />
      </Suspense>
    </div>
  );
};

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/purchases',
  component: PurchasesPage
});
