import { createRoute } from '@tanstack/react-router';
import { Typography } from '@mui/material';
import React, { Suspense } from 'react';
import SuspenseLoader from '@/shared/components/SuspenseLoader';
import { rootRoute } from '@/routes/__root';

const ReportDashboard = React.lazy(() => import('@/features/reports/components/ReportDashboard'));

const DashboardPage = (): JSX.Element => {
  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Bảng điều khiển
      </Typography>
      <Suspense fallback={<SuspenseLoader label="Đang tải báo cáo" />}>
        <ReportDashboard />
      </Suspense>
    </div>
  );
};

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: DashboardPage
});
