import { createRoute } from '@tanstack/react-router';
import { Typography } from '@mui/material';
import React, { Suspense } from 'react';
import SuspenseLoader from '@/shared/components/SuspenseLoader';
import { rootRoute } from '@/routes/__root';

const CategoryManager = React.lazy(() => import('@/features/categories/components/CategoryManager'));

const CategoriesPage = (): JSX.Element => {
  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Danh mục
      </Typography>
      <Suspense fallback={<SuspenseLoader label="Đang tải danh mục" />}>
        <CategoryManager />
      </Suspense>
    </div>
  );
};

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/categories',
  component: CategoriesPage
});
