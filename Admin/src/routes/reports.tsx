import { createRoute } from '@tanstack/react-router';
import { Typography } from '@mui/material';
import React, { Suspense } from 'react';
import SuspenseLoader from '@/shared/components/SuspenseLoader';
import { rootRoute } from '@/routes/__root';

const ReportDetails = React.lazy(() => import('@/features/reports/components/ReportDetails'));

const ReportsPage = (): JSX.Element => {
  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Báo cáo
      </Typography>
      <Suspense fallback={<SuspenseLoader label="Đang tải báo cáo" />}>
        <ReportDetails />
      </Suspense>
    </div>
  );
};

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/reports',
  component: ReportsPage
});
