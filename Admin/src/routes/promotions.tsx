import { createRoute } from '@tanstack/react-router';
import { Typography } from '@mui/material';
import React, { Suspense } from 'react';
import SuspenseLoader from '@/shared/components/SuspenseLoader';
import { rootRoute } from '@/routes/__root';

const PromotionManager = React.lazy(() => import('@/features/promotions/components/PromotionManager'));

const PromotionsPage = (): JSX.Element => {
  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Khuyến mãi
      </Typography>
      <Suspense fallback={<SuspenseLoader label="Đang tải khuyến mãi" />}>
        <PromotionManager />
      </Suspense>
    </div>
  );
};

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/promotions',
  component: PromotionsPage
});
