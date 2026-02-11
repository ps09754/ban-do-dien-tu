import { createRoute, Link } from '@tanstack/react-router';
import {
  Box,
  Button,
  Chip,
  Divider,
  Grid,
  Rating,
  Stack,
  Typography
} from '@mui/material';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { rootRoute } from '@/routes/__root';
import { fetchProductById, fetchProductsByCategory } from '@/features/products/api/productsApi';
import { useCart } from '@/features/cart/hooks/useCart';
import type { Product } from '~types';

const ProductMiniCard = ({ product }: { product: Product }): JSX.Element => {
  return (
    <Box className="product-card" sx={{ p: 2, height: '100%' }}>
      <Box
        component="img"
        src={product.images?.[0]}
        alt={product.name}
        sx={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 2 }}
      />
      <Stack spacing={0.5} sx={{ mt: 1 }}>
        <Typography fontWeight={600} className="promo-title">
          {product.name}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {product.brand}
        </Typography>
        <Typography fontWeight={700} color="var(--red-700)">
          {product.price.toLocaleString()} VND
        </Typography>
      </Stack>
    </Box>
  );
};

const ProductDetailPage = (): JSX.Element => {
  const { productId } = Route.useParams();
  const { addItem } = useCart();

  const { data: product } = useSuspenseQuery({
    queryKey: ['product', productId],
    queryFn: () => fetchProductById(productId)
  });

  const categoryId =
    typeof product.category === 'string' ? product.category : product.category?._id;

  const { data: relatedData } = useSuspenseQuery({
    queryKey: ['related-products', productId, categoryId],
    queryFn: () => fetchProductsByCategory(categoryId ?? '', 8)
  });

  const related = useMemo(
    () => relatedData.items.filter((item) => item._id !== product._id).slice(0, 6),
    [relatedData.items, product._id]
  );

  const [activeImage, setActiveImage] = useState(product.images?.[0] ?? '');

  useEffect(() => {
    setActiveImage(product.images?.[0] ?? '');
  }, [product._id, product.images]);

  const highlights = product.highlights?.length
    ? product.highlights
    : ['Hỗ trợ trả góp 0%', 'Giao hàng nhanh trong ngày', 'Đổi trả nếu lỗi kỹ thuật'];

  return (
    <Stack spacing={4}>
      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Stack className="detail-gallery" direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <Stack className="detail-thumbs" spacing={1}>
              {(product.images?.length ? product.images : [activeImage]).map((image, index) => (
                <Box
                  key={`${image}-${index}`}
                  component="img"
                  src={image}
                  alt={`${product.name}-${index}`}
                  className={`detail-thumb ${image === activeImage ? 'active' : ''}`}
                  onClick={() => setActiveImage(image)}
                />
              ))}
            </Stack>
            <Box className="detail-main">
              {activeImage ? (
                <Box component="img" src={activeImage} alt={product.name} />
              ) : null}
            </Box>
          </Stack>
        </Grid>
        <Grid item xs={12} md={6}>
          <Stack spacing={2} className="detail-info">
            <Typography variant="h5" fontWeight={700}>
              {product.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Mã sản phẩm: {product.sku} · {product.brand} · Xuất xứ: {product.origin || 'Đang cập nhật'}
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <Rating value={product.rating || 0} precision={0.1} readOnly size="small" />
              <Typography variant="caption" color="text.secondary">
                {product.reviewCount || 0} đánh giá
              </Typography>
            </Stack>
            <Stack direction="row" spacing={2} alignItems="baseline">
              <Typography variant="h4" fontWeight={800} color="var(--red-700)">
                {product.price.toLocaleString()} VND
              </Typography>
              {product.oldPrice ? (
                <Typography variant="body2" sx={{ textDecoration: 'line-through', color: 'text.secondary' }}>
                  {product.oldPrice.toLocaleString()} VND
                </Typography>
              ) : null}
              {product.discountPercent ? (
                <Chip size="small" color="error" label={`Giảm ${product.discountPercent}%`} />
              ) : null}
            </Stack>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              {product.tags?.map((tag) => (
                <Chip key={tag} size="small" label={tag} />
              ))}
            </Stack>
            <Box className="detail-promo">
              <Typography fontWeight={700} color="var(--red-700)">
                Khuyến mãi · Ưu đãi
              </Typography>
              <Stack component="ul" sx={{ pl: 2, m: 0 }} spacing={0.5}>
                {highlights.map((item) => (
                  <Typography key={item} component="li" variant="body2">
                    {item}
                  </Typography>
                ))}
              </Stack>
            </Box>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Button variant="contained" color="error">
                Mua ngay
              </Button>
              <Button variant="outlined" onClick={() => addItem(product)}>
                Thêm vào giỏ
              </Button>
              <Button variant="contained" sx={{ bgcolor: '#1e88e5' }}>
                Trả góp
              </Button>
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} className="detail-policy">
              <Box>
                <Typography fontWeight={600}>Bảo hành</Typography>
                <Typography variant="body2" color="text.secondary">
                  {product.warrantyMonths || 12} tháng
                </Typography>
              </Box>
              <Box>
                <Typography fontWeight={600}>Giao hàng</Typography>
                <Typography variant="body2" color="text.secondary">
                  Nội thành 2-4 giờ
                </Typography>
              </Box>
              <Box>
                <Typography fontWeight={600}>Hotline</Typography>
                <Typography variant="body2" color="text.secondary">
                  1900 9999
                </Typography>
              </Box>
            </Stack>
          </Stack>
        </Grid>
      </Grid>

      <Divider />

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Thông số kỹ thuật
          </Typography>
          <Box className="spec-table">
            {(product.specs?.length ? product.specs : []).map((spec, index) => (
              <Box key={`${spec.label}-${index}`} className="spec-row">
                <Typography variant="body2">{spec.label}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {spec.value}
                </Typography>
              </Box>
            ))}
            {!product.specs?.length ? (
              <Typography variant="body2" color="text.secondary">
                Đang cập nhật thông số kỹ thuật.
              </Typography>
            ) : null}
          </Box>
        </Grid>
        <Grid item xs={12} md={5}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Mô tả sản phẩm
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-line' }}>
            {product.description || 'Đang cập nhật mô tả.'}
          </Typography>
        </Grid>
      </Grid>

      <Divider />

      <Stack spacing={2}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h6" fontWeight={700}>
            Sản phẩm liên quan
          </Typography>
          <Link to="/products" style={{ textDecoration: 'none' }}>
            Xem tất cả
          </Link>
        </Stack>
        <Grid container spacing={2}>
          {related.map((item) => (
            <Grid item xs={12} sm={6} md={4} key={item._id}>
              <Link to="/products/$productId" params={{ productId: item._id }} style={{ textDecoration: 'none' }}>
                <ProductMiniCard product={item} />
              </Link>
            </Grid>
          ))}
        </Grid>
      </Stack>
    </Stack>
  );
};

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/products/$productId',
  component: ProductDetailPage
});
