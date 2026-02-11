import { createRoute } from '@tanstack/react-router';
import { Button, Stack, Typography } from '@mui/material';
import React, { Suspense, useState } from 'react';
import SuspenseLoader from '@/shared/components/SuspenseLoader';
import { rootRoute } from '@/routes/__root';

const ProductGrid = React.lazy(() => import('@/features/products/components/ProductGrid'));

const PromotionsPage = (): JSX.Element => {
  const [sort, setSort] = useState<'newest' | 'price_asc' | 'price_desc' | 'sold_desc' | 'discount'>('discount');

  return (
    <Stack spacing={2}>
      <Typography variant="h4">Khuyến mãi</Typography>
      <Typography variant="body2" color="text.secondary">
        Sản phẩm đang giảm giá
      </Typography>
      <Stack spacing={2}>
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
          <Typography fontWeight={600}>Sắp xếp:</Typography>
          <Button
            size="small"
            variant={sort === 'discount' ? 'contained' : 'outlined'}
            onClick={() => setSort('discount')}
          >
            Giảm nhiều
          </Button>
          <Button
            size="small"
            variant={sort === 'newest' ? 'contained' : 'outlined'}
            onClick={() => setSort('newest')}
          >
            Mới nhất
          </Button>
          <Button
            size="small"
            variant={sort === 'price_asc' ? 'contained' : 'outlined'}
            onClick={() => setSort('price_asc')}
          >
            Giá tăng
          </Button>
          <Button
            size="small"
            variant={sort === 'price_desc' ? 'contained' : 'outlined'}
            onClick={() => setSort('price_desc')}
          >
            Giá giảm
          </Button>
          <Button
            size="small"
            variant={sort === 'sold_desc' ? 'contained' : 'outlined'}
            onClick={() => setSort('sold_desc')}
          >
            Bán chạy
          </Button>
        </Stack>
        <Suspense fallback={<SuspenseLoader label="Đang tải khuyến mãi" />}>
          <ProductGrid sort={sort} discounted />
        </Suspense>
      </Stack>
    </Stack>
  );
};

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/promotions',
  component: PromotionsPage
});
