import { createRoute } from '@tanstack/react-router';
import { Typography } from '@mui/material';
import React, { Suspense } from 'react';
import SuspenseLoader from '@/shared/components/SuspenseLoader';
import { rootRoute } from '@/routes/__root';

const EventManager = React.lazy(() => import('@/features/events/components/EventManager'));

const EventsPage = (): JSX.Element => {
  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Sự kiện
      </Typography>
      <Suspense fallback={<SuspenseLoader label="Đang tải sự kiện" />}>
        <EventManager />
      </Suspense>
    </div>
  );
};

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/events',
  component: EventsPage
});
