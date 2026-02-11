import { createRoute, Link } from '@tanstack/react-router';
import {
  Box,
  Button,
  Chip,
  Divider,
  Grid,
  Stack,
  Typography
} from '@mui/material';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PaymentsIcon from '@mui/icons-material/Payments';
import VerifiedIcon from '@mui/icons-material/Verified';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import { useSuspenseQuery } from '@tanstack/react-query';
import { rootRoute } from '@/routes/__root';
import { apiFetch } from '@/shared/lib/api';
import type { ApiSuccess, HomeData, Product } from '~types';
import PromotionList from '@/features/promotions/components/PromotionList';

const fetchHome = async (): Promise<HomeData> => {
  const response = await apiFetch<ApiSuccess<HomeData>>('/home');
  return response.data;
};

const PriceBlock = ({ product, salePrice }: { product: Product; salePrice?: number }): JSX.Element => {
  const price = salePrice ?? product.price;
  return (
    <Stack spacing={0.5}>
      <Typography fontWeight={700} color="var(--red-700)">
        {price.toLocaleString()} VND
      </Typography>
      {product.oldPrice ? (
        <Typography variant="caption" sx={{ textDecoration: 'line-through', color: 'text.secondary' }}>
          {product.oldPrice.toLocaleString()} VND
        </Typography>
      ) : null}
    </Stack>
  );
};

const ProductTile = ({ product }: { product: Product }): JSX.Element => (
  <Stack className="product-card" sx={{ p: 2, height: '100%' }} spacing={1}>
    <Link
      to="/products/$productId"
      params={{ productId: product._id }}
      style={{ textDecoration: 'none', color: 'inherit' }}
    >
      <Box
        component="img"
        src={product.images?.[0]}
        alt={product.name}
        sx={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 2 }}
      />
      <Stack spacing={0.5} sx={{ mt: 1 }}>
        <Typography fontWeight={600}>{product.name}</Typography>
        <Typography variant="caption" color="text.secondary">
          {product.brand}
        </Typography>
      </Stack>
    </Link>
    <PriceBlock product={product} />
    <Stack direction="row" spacing={1} flexWrap="wrap">
      {product.tags?.slice(0, 2).map((tag) => (
        <Chip key={tag} size="small" label={tag} color="error" />
      ))}
      {product.discountPercent ? (
        <Chip size="small" label={`-${product.discountPercent}%`} color="warning" />
      ) : null}
    </Stack>
  </Stack>
);

const HomePage = (): JSX.Element => {
  const { data } = useSuspenseQuery({ queryKey: ['home'], queryFn: fetchHome });
  const hero = data.heroBanners[0];
  const featureIcons = [LocalShippingIcon, PaymentsIcon, VerifiedIcon, SupportAgentIcon];

  return (
    <Stack spacing={5}>
      <Grid container spacing={3} alignItems="stretch">
        <Grid item xs={12} md={8}>
          <Box
            className="hero-gradient"
            sx={{
              borderRadius: 4,
              p: { xs: 3, md: 5 },
              minHeight: 320,
              display: 'flex',
              alignItems: 'center',
              backgroundImage: hero ? `url(${hero.image})` : undefined,
              backgroundBlendMode: 'overlay',
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            <Stack spacing={2} maxWidth={420}>
              {hero?.badge ? <span className="badge-pill">{hero.badge}</span> : null}
              <Typography variant="h3" className="section-title">
                {hero?.title || 'Siêu ưu đãi'}
              </Typography>
              <Typography>{hero?.subtitle || 'Ưu đãi PC cực hot'} </Typography>
              <Stack direction="row" spacing={2}>
                <Button variant="contained" sx={{ bgcolor: 'var(--gold-500)', color: '#1f1b1b' }}>
                  Mua ngay
                </Button>
                <Button variant="outlined" sx={{ borderColor: '#fff', color: '#fff' }}>
                  Xem thêm
                </Button>
              </Stack>
            </Stack>
          </Box>
        </Grid>
        <Grid item xs={12} md={4}>
          <Stack spacing={2}>
            {data.promoBanners.map((promo) => (
              <Box
                key={promo._id}
                sx={{
                  borderRadius: 3,
                  overflow: 'hidden',
                  position: 'relative',
                  minHeight: 100,
                  backgroundImage: `url(${promo.image})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }}
              >
                <Box sx={{ p: 2, background: 'rgba(0,0,0,0.45)', color: '#fff', height: '100%' }}>
                  <Typography fontWeight={700}>{promo.title}</Typography>
                  <Typography variant="body2">{promo.subtitle}</Typography>
                </Box>
              </Box>
            ))}
          </Stack>
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        {data.features.map((feature, index) => {
          const Icon = featureIcons[index % featureIcons.length];
          return (
          <Grid item xs={12} md={3} key={feature.title}>
            <Box className="feature-card">
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box className="feature-icon">
                  <Icon fontSize="small" />
                </Box>
                <Stack spacing={0.3}>
                  <Typography fontWeight={700} color="var(--red-700)">
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {feature.desc}
                  </Typography>
                </Stack>
              </Stack>
            </Box>
          </Grid>
        );
        })}
      </Grid>

      <Box className="section-shell">
        <Stack spacing={2}>
          <Typography className="section-title" variant="h4">
            Khuyến mãi
          </Typography>
          <PromotionList />
        </Stack>
      </Box>

      {data.categoryBlocks.map((block) => (
        <Box key={block.category._id} className="category-shell">
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography className="section-title" variant="h4">
              {block.category.name}
            </Typography>
            <Button size="small">Xem tất cả</Button>
          </Stack>
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <Box
                sx={{
                  borderRadius: 3,
                  overflow: 'hidden',
                  height: '100%',
                  backgroundImage: `url(${block.category.bannerImage})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  display: 'flex',
                  alignItems: 'flex-end'
                }}
              >
                <Box sx={{ p: 2, width: '100%', background: 'rgba(122,10,10,0.75)', color: '#fff' }}>
                  <Typography fontWeight={700}>{block.category.label}</Typography>
                  <Typography variant="body2">{block.category.description}</Typography>
                </Box>
              </Box>
            </Grid>
            <Grid item xs={12} md={9}>
              <Grid container spacing={2}>
                {block.products.map((product) => (
                  <Grid item xs={12} sm={6} md={4} key={product._id}>
                    <ProductTile product={product} />
                  </Grid>
                ))}
              </Grid>
            </Grid>
          </Grid>
        </Stack>
        </Box>
      ))}

      <Box>
        <Typography className="section-title" variant="h4" gutterBottom>
          Đối tác chiến lược
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          {data.brands.map((brand) => (
            <Box key={brand._id} className="brand-chip" sx={{ display: 'flex', alignItems: 'center' }}>
              <Box
                component="img"
                src={brand.logo}
                alt={brand.name}
                sx={{ height: 28, width: 'auto' }}
              />
            </Box>
          ))}
        </Stack>
      </Box>

      <Box>
        <Typography className="section-title" variant="h4" gutterBottom>
          Tin tức công nghệ
        </Typography>
        <Grid container spacing={3}>
          {data.news.map((item) => (
            <Grid item xs={12} md={4} key={item._id}>
              <Stack className="feature-card" spacing={1}>
                <Box
                  component="img"
                  src={item.image}
                  alt={item.title}
                  sx={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 2 }}
                />
                <Typography fontWeight={700}>{item.title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {item.summary}
                </Typography>
              </Stack>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Stack>
  );
};

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage
});
