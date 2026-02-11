import { createRoute } from '@tanstack/react-router';
import { Typography } from '@mui/material';
import React, { Suspense } from 'react';
import SuspenseLoader from '@/shared/components/SuspenseLoader';
import { rootRoute } from '@/routes/__root';

const BannerManager = React.lazy(() => import('@/features/banners/components/BannerManager'));

const BannersPage = (): JSX.Element => {
  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Ảnh banner
      </Typography>
      <Suspense fallback={<SuspenseLoader label="Đang tải banner" />}>
        <BannerManager />
      </Suspense>
    </div>
  );
};

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/banners',
  component: BannersPage
});
