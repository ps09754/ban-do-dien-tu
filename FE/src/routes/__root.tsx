import { createRootRoute, Link, Outlet } from '@tanstack/react-router';
import {
  AppBar,
  Badge,
  Box,
  Button,
  Container,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Toolbar,
  Typography
} from '@mui/material';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useCart } from '@/features/cart/hooks/useCart';
import { fetchCategories } from '@/features/categories/api/categoriesApi';

const navLinks = [
  { to: '/', label: 'Trang chủ' },
  { to: '/promotions', label: 'Khuyến mãi' },
  { to: '/events', label: 'Sự kiện' },
  { to: '/cart', label: 'Giỏ hàng' }
];

const Header = (): JSX.Element => {
  const { items } = useCart();
  const { data } = useSuspenseQuery({
    queryKey: ['categories-nav'],
    queryFn: () => fetchCategories(50)
  });
  const categories = useMemo(
    () => [...data.items].sort((a, b) => a.order - b.order),
    [data.items]
  );
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const menuOpen = Boolean(anchorEl);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  return (
    <AppBar position="sticky" sx={{ background: 'var(--red-800)' }}>
      <Box sx={{ background: 'var(--red-900)', py: 0.5 }}>
        <Container>
            <Typography variant="caption" sx={{ color: '#fff', letterSpacing: 1 }}>
              ƯU ĐÃI HÔM NAY · Miễn phí vận chuyển đơn từ 1.000.000 VND
            </Typography>
        </Container>
      </Box>
      <Toolbar>
        <Container sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Stack spacing={0}>
            <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: 2 }}>
              STARTECH
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.8 }}>
              Thiên đường ưu đãi
            </Typography>
          </Stack>
          <TextField
            placeholder="Tìm sản phẩm, thương hiệu, SKU..."
            size="small"
            sx={{
              flex: 1,
              background: '#fff',
              borderRadius: 2,
              '& .MuiOutlinedInput-root': { borderRadius: 2 }
            }}
          />
          <Button variant="contained" sx={{ background: 'var(--gold-500)', color: '#1f1b1b' }}>
            Tìm kiếm
          </Button>
          <Badge color="warning" badgeContent={items.length} sx={{ ml: 2 }}>
            <Link to="/cart" style={{ color: '#fff', textDecoration: 'none' }}>
              Giỏ hàng
            </Link>
          </Badge>
        </Container>
      </Toolbar>
      <Box sx={{ background: 'var(--red-700)' }}>
        <Container>
          <Stack direction="row" spacing={3} sx={{ py: 1, alignItems: 'center' }}>
            <Link to="/" className="nav-link">
              Trang chủ
            </Link>
            <Button
              onClick={handleMenuOpen}
              className="nav-link nav-button"
              sx={{
                color: '#fff',
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '15px',
                letterSpacing: '0.2px',
                lineHeight: 1.2,
                minWidth: 'auto',
                p: 0,
                fontFamily: 'inherit'
              }}
            >
              Sản phẩm
            </Button>
            <Menu
              anchorEl={anchorEl}
              open={menuOpen}
              onClose={handleMenuClose}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
              transformOrigin={{ vertical: 'top', horizontal: 'left' }}
              PaperProps={{ sx: { minWidth: 220, borderRadius: 2 } }}
            >
              <MenuItem component={Link} to="/products" onClick={handleMenuClose}>
                Tất cả sản phẩm
              </MenuItem>
              {categories.map((category) => (
                <MenuItem
                  key={category._id}
                  component={Link}
                  to="/products"
                  search={{ category: category._id }}
                  onClick={handleMenuClose}
                >
                  {category.name}
                </MenuItem>
              ))}
            </Menu>
            {navLinks
              .filter((link) => link.to !== '/')
              .map((link) => (
                <Link key={link.to} to={link.to} className="nav-link">
                  {link.label}
                </Link>
              ))}
          </Stack>
        </Container>
      </Box>
    </AppBar>
  );
};

const Footer = (): JSX.Element => {
  return (
    <Box className="footer-grid" sx={{ mt: 6, py: 6 }}>
      <Container>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={4} justifyContent="space-between">
          <Stack spacing={1}>
            <Typography variant="h6">STARTECH</Typography>
            <Typography variant="body2">Thiết bị PC và phụ kiện chính hãng.</Typography>
          </Stack>
          <Stack spacing={1}>
            <Typography variant="subtitle1">Chăm sóc khách hàng</Typography>
            <Typography variant="body2">Hotline: 1900 9999</Typography>
            <Typography variant="body2">Email: support@startech.com</Typography>
          </Stack>
          <Stack spacing={1}>
            <Typography variant="subtitle1">Chính sách</Typography>
            <Typography variant="body2">Bảo hành</Typography>
            <Typography variant="body2">Vận chuyển</Typography>
            <Typography variant="body2">Đổi trả</Typography>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
};

export const rootRoute = createRootRoute({
  component: () => (
    <Box minHeight="100vh" display="flex" flexDirection="column">
      <Header />
      <Container sx={{ py: 4, flex: 1 }}>
        <Outlet />
      </Container>
      <Footer />
    </Box>
  )
});
