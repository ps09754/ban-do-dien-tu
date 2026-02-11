import { Link } from '@tanstack/react-router';
import { Button, Card, CardContent, CardMedia, Chip, Grid, Stack, Typography } from '@mui/material';
import { useSuspenseQuery } from '@tanstack/react-query';
import type { Product } from '~types';
import { fetchProducts } from '../api/productsApi';
import { useCart } from '@/features/cart/hooks/useCart';

const ProductCard = ({ product }: { product: Product }): JSX.Element => {
  const { addItem } = useCart();
  const image = product.images?.[0];

  return (
    <Card className="product-card" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Link to="/products/$productId" params={{ productId: product._id }} style={{ textDecoration: 'none' }}>
        <CardMedia
          component="img"
          height="180"
          image={image}
          alt={product.name}
          sx={{ objectFit: 'cover' }}
        />
      </Link>
      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Stack spacing={1} sx={{ flex: 1 }}>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {product.tags?.slice(0, 2).map((tag) => (
              <Chip key={tag} size="small" label={tag} color="error" />
            ))}
            {product.discountPercent ? (
              <Chip size="small" label={`-${product.discountPercent}%`} color="warning" />
            ) : null}
          </Stack>
          <Link to="/products/$productId" params={{ productId: product._id }} style={{ textDecoration: 'none' }}>
            <Typography variant="subtitle1" fontWeight={600} color="text.primary">
              {product.name}
            </Typography>
          </Link>
          <Typography variant="body2" color="text.secondary">
            {product.brand} · {product.category?.name || 'Danh mục'}
          </Typography>
          <Typography variant="h6" className="price">
            {product.price.toLocaleString()} VND
          </Typography>
          {product.oldPrice ? (
            <Typography variant="caption" sx={{ textDecoration: 'line-through' }}>
              {product.oldPrice.toLocaleString()} VND
            </Typography>
          ) : null}
          <Typography variant="caption" color="text.secondary">
            Tồn kho: {product.stock}
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1}>
          <Button variant="contained" size="small" onClick={() => addItem(product)}>
            Thêm vào giỏ
          </Button>
          <Button
            variant="outlined"
            size="small"
            component={Link}
            to="/products/$productId"
            params={{ productId: product._id }}
          >
            Xem chi tiết
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
};

const ProductGrid = ({
  categoryId,
  brands,
  minPrice,
  maxPrice,
  sort,
  discounted
}: {
  categoryId?: string;
  brands?: string[];
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  discounted?: boolean;
}): JSX.Element => {
  const { data } = useSuspenseQuery({
    queryKey: ['products', categoryId, brands, minPrice, maxPrice, sort, discounted],
    queryFn: () =>
      fetchProducts({
        category: categoryId,
        brand: brands,
        minPrice,
        maxPrice,
        sort,
        discounted
      })
  });

  return (
    <Grid container spacing={3}>
      {data.items.map((product) => (
        <Grid item key={product._id} xs={12} sm={6} md={3} sx={{ display: 'flex' }}>
          <ProductCard product={product} />
        </Grid>
      ))}
    </Grid>
  );
};

export default ProductGrid;
