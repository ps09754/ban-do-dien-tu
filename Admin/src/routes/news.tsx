import { createRoute } from '@tanstack/react-router';
import { Typography } from '@mui/material';
import React, { Suspense } from 'react';
import SuspenseLoader from '@/shared/components/SuspenseLoader';
import { rootRoute } from '@/routes/__root';

const NewsManager = React.lazy(() => import('@/features/news/components/NewsManager'));

const NewsPage = (): JSX.Element => {
  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Tin tức
      </Typography>
      <Suspense fallback={<SuspenseLoader label="Đang tải tin tức" />}>
        <NewsManager />
      </Suspense>
    </div>
  );
};

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/news',
  component: NewsPage
});
