import { router } from '@/app/router';
import SuspenseLoader from '@/shared/components/SuspenseLoader';
import { queryClient } from '@/shared/lib/queryClient';
import { CssBaseline } from '@mui/material';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';

const rootElement = document.getElementById('root-ad');

if (!rootElement) {
  throw new Error('Root element not found');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <CssBaseline />
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={<SuspenseLoader label="Đang tải trang quản trị" />}>
        <RouterProvider router={router} />
      </Suspense>
    </QueryClientProvider>
  </React.StrictMode>
);
