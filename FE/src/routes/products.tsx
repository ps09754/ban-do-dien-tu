import { createRoute } from '@tanstack/react-router';
import {
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  FormGroup,
  Slider,
  Stack,
  Typography
} from '@mui/material';
import { useSuspenseQuery } from '@tanstack/react-query';
import React, { Suspense, useEffect, useMemo, useState } from 'react';
import SuspenseLoader from '@/shared/components/SuspenseLoader';
import { rootRoute } from '@/routes/__root';
import { fetchCategories } from '@/features/categories/api/categoriesApi';
import { fetchBrands } from '@/features/brands/api/brandsApi';

const ProductGrid = React.lazy(() => import('@/features/products/components/ProductGrid'));
const PRICE_MIN = 0;
const PRICE_MAX = 100000000;

const ProductsPage = (): JSX.Element => {
  const { category } = Route.useSearch();
  const { data: categoryData } = useSuspenseQuery({
    queryKey: ['categories'],
    queryFn: () => fetchCategories(50)
  });
  const { data: brandData } = useSuspenseQuery({
    queryKey: ['brands'],
    queryFn: () => fetchBrands(50)
  });
  const selectedCategory = categoryData.items.find((item) => item._id === category);
  const [activeCategory, setActiveCategory] = useState(category ?? '');
  const [activeBrands, setActiveBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<number[]>([PRICE_MIN, PRICE_MAX]);
  const [sort, setSort] = useState<'newest' | 'price_asc' | 'price_desc' | 'sold_desc'>('newest');

  useEffect(() => {
    setActiveCategory(category ?? '');
  }, [category]);

  const brands = useMemo(() => brandData.items, [brandData]);
  const categories = useMemo(() => categoryData.items, [categoryData]);

  const toggleBrand = (brandName: string) => {
    setActiveBrands((prev) =>
      prev.includes(brandName) ? prev.filter((item) => item !== brandName) : [...prev, brandName]
    );
  };

  const resetFilters = () => {
    setActiveCategory('');
    setActiveBrands([]);
    setPriceRange([PRICE_MIN, PRICE_MAX]);
    setSort('newest');
  };

  return (
    <Stack spacing={2}>
      <Typography variant="h4">Sản phẩm</Typography>
      <Typography variant="body2" color="text.secondary">
        {selectedCategory ? `Danh mục: ${selectedCategory.name}` : 'Tất cả sản phẩm'}
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '280px 1fr' },
          gap: 3
        }}
      >
        <Stack spacing={2} sx={{ p: 2, borderRadius: 3, bgcolor: '#fff', border: '1px solid #f1d1d1' }}>
          <Typography fontWeight={700}>Bộ lọc</Typography>
          <Divider />
          <Stack spacing={1}>
            <Typography fontWeight={600}>Mức giá</Typography>
            <Slider
              value={priceRange}
              onChange={(_, value) => setPriceRange(value as number[])}
              min={PRICE_MIN}
              max={PRICE_MAX}
              step={500000}
              valueLabelDisplay="auto"
              valueLabelFormat={(value) => `${value.toLocaleString()} VND`}
            />
            <Stack direction="row" spacing={1} justifyContent="space-between">
              <Typography variant="caption">{priceRange[0].toLocaleString()} VND</Typography>
              <Typography variant="caption">{priceRange[1].toLocaleString()} VND</Typography>
            </Stack>
          </Stack>
          <Divider />
          <Stack spacing={1}>
            <Typography fontWeight={600}>Hãng</Typography>
            <FormGroup>
              {brands.map((brand) => (
                <FormControlLabel
                  key={brand._id}
                  control={
                    <Checkbox
                      checked={activeBrands.includes(brand.name)}
                      onChange={() => toggleBrand(brand.name)}
                    />
                  }
                  label={brand.name}
                />
              ))}
            </FormGroup>
          </Stack>
          <Divider />
          <Stack spacing={1}>
            <Typography fontWeight={600}>Danh mục</Typography>
            <FormGroup>
              {categories.map((cat) => (
                <FormControlLabel
                  key={cat._id}
                  control={
                    <Checkbox
                      checked={activeCategory === cat._id}
                      onChange={() => setActiveCategory(activeCategory === cat._id ? '' : cat._id)}
                    />
                  }
                  label={cat.name}
                />
              ))}
            </FormGroup>
          </Stack>
          <Button variant="outlined" onClick={resetFilters}>
            Xóa bộ lọc
          </Button>
        </Stack>

        <Stack spacing={2}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
            <Typography fontWeight={600}>Sắp xếp:</Typography>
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
          <Suspense fallback={<SuspenseLoader label="Đang tải sản phẩm" />}>
            <ProductGrid
              categoryId={activeCategory || undefined}
              brands={activeBrands}
              minPrice={priceRange[0]}
              maxPrice={priceRange[1]}
              sort={sort}
            />
          </Suspense>
        </Stack>
      </Box>
    </Stack>
  );
};

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/products',
  validateSearch: (search) => ({
    category: typeof search.category === 'string' ? search.category : undefined
  }),
  component: ProductsPage
});
