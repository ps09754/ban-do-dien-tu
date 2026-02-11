import { createRoute } from '@tanstack/react-router';
import { Typography } from '@mui/material';
import React, { Suspense } from 'react';
import SuspenseLoader from '@/shared/components/SuspenseLoader';
import { rootRoute } from '@/routes/__root';

const FinanceManager = React.lazy(() => import('@/features/finance/components/FinanceManager'));

const FinancePage = (): JSX.Element => {
  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Thu chi
      </Typography>
      <Suspense fallback={<SuspenseLoader label="Đang tải thu chi" />}>
        <FinanceManager />
      </Suspense>
    </div>
  );
};

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/finance',
  component: FinancePage
});
