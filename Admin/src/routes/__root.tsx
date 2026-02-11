import { createRootRoute, Link, Outlet } from '@tanstack/react-router';
import {
  Autocomplete,
  Box,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { useNavigate } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { useEffect, useMemo, useState } from 'react';
import { searchProducts } from '@/features/products/api/productsApi';
import type { Product } from '~types';

const navLinks = [
  { to: '/', label: 'Bảng điều khiển' },
  { to: '/products', label: 'Sản phẩm' },
  { to: '/categories', label: 'Danh mục' },
  { to: '/purchases', label: 'Nhập hàng' },
  { to: '/sales', label: 'Bán hàng' },
  { to: '/finance', label: 'Thu chi' },
  { to: '/promotions', label: 'Khuyến mãi' },
  { to: '/events', label: 'Sự kiện' },
  { to: '/reports', label: 'Báo cáo' },
  { to: '/banners', label: 'Ảnh banner' },
  { to: '/brands', label: 'Thương hiệu' },
  { to: '/news', label: 'Tin tức' }
];

const RootLayout = (): JSX.Element => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const handle = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(handle);
  }, [search]);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-product-search', debounced],
    queryFn: () => searchProducts(debounced, 8),
    enabled: debounced.length >= 2
  });

  const options = useMemo<Product[]>(() => data?.items ?? [], [data?.items]);

  return (
    <Box minHeight="100vh" display="flex" bgcolor="#fff" color="#111">
      <Box
        component="aside"
        sx={{
          width: 240,
          borderRight: '1px solid #eee',
          p: 3,
          display: 'flex',
          flexDirection: 'column',
          gap: 2
        }}
      >
        <Typography variant="h6" fontWeight={800} letterSpacing={1}>
          STARTECH ADMIN
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Quản trị cửa hàng
        </Typography>
        <Divider />
        <Stack spacing={1}>
          {navLinks.map((link) => (
            <Box
              key={link.to}
              component={Link}
              to={link.to}
              sx={{
                textDecoration: 'none',
                color: '#111',
                fontWeight: 600,
                fontSize: 14,
                px: 1.5,
                py: 1,
                borderRadius: 2,
                '&:hover': { bgcolor: '#f4f4f4' }
              }}
            >
              {link.label}
            </Box>
          ))}
        </Stack>
        <Box mt="auto">
          <Divider sx={{ mb: 2 }} />
          <Typography variant="body2" fontWeight={600}>
            Cần hỗ trợ?
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Liên hệ kỹ thuật: 1900 9999
          </Typography>
        </Box>
      </Box>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box
          sx={{
            px: 3,
            py: 2,
            borderBottom: '1px solid #eee',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2
          }}
        >
          <Stack spacing={0.5}>
            <Typography variant="caption" color="text.secondary">
              Pages / Dashboard
            </Typography>
            <Typography variant="h6" fontWeight={700}>
              Bảng điều khiển
            </Typography>
          </Stack>
          <Stack direction="row" spacing={2} alignItems="center">
            <Autocomplete
              size="small"
              sx={{ minWidth: 280 }}
              options={options}
              inputValue={search}
              loading={isLoading}
              noOptionsText={debounced.length >= 2 ? 'Không tìm thấy sản phẩm' : 'Nhập từ khóa để tìm'}
              filterOptions={(items) => items}
              getOptionLabel={(option) => option.name || ''}
              onInputChange={(_, value) => setSearch(value)}
              onChange={(_, value) => {
                if (!value) return;
                navigate({ to: '/products/$productId', params: { productId: value._id } });
                setSearch('');
              }}
              renderOption={(props, option) => (
                <Box
                  component="li"
                  {...props}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    py: 1
                  }}
                >
                  {option.images?.[0] ? (
                    <Box
                      component="img"
                      src={option.images[0]}
                      alt={option.name}
                      sx={{ width: 36, height: 36, borderRadius: 1.5, objectFit: 'cover' }}
                    />
                  ) : (
                    <Box sx={{ width: 36, height: 36, borderRadius: 1.5, bgcolor: '#f1f1f1' }} />
                  )}
                  <Box>
                    <Typography variant="body2" fontWeight={600}>
                      {option.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {option.sku || option.brand}
                    </Typography>
                  </Box>
                </Box>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder="Tìm sản phẩm..."
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <>
                        {isLoading ? <CircularProgress color="inherit" size={16} /> : null}
                        {params.InputProps.endAdornment}
                      </>
                    )
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 999 } }}
                />
              )}
            />
            <IconButton>
              <NotificationsNoneIcon />
            </IconButton>
            <Stack direction="row" spacing={1} alignItems="center">
              <AccountCircleIcon />
              <Typography variant="body2" fontWeight={600}>
                Admin
              </Typography>
            </Stack>
          </Stack>
        </Box>
        <Box sx={{ p: 3 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export const rootRoute = createRootRoute({
  component: RootLayout
});
