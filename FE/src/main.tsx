import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import { CssBaseline } from '@mui/material';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import SuspenseLoader from '@/shared/components/SuspenseLoader';
import { queryClient } from '@/shared/lib/queryClient';
import { router } from '@/app/router';
import { CartProvider } from '@/features/cart/hooks/useCart';
import './index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element not found');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <CssBaseline />
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <Suspense fallback={<SuspenseLoader label="Đang tải nội dung" />}>
          <RouterProvider router={router} />
        </Suspense>
      </CartProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
