import { Link } from '@tanstack/react-router';
import { Box, IconButton, Stack, Typography } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useMemo, useRef } from 'react';
import { fetchActivePromotionItems } from '@/features/promotions/api/promotionsApi';
import type { ActivePromotionItem } from '~types';

const PromotionCard = ({ item }: { item: ActivePromotionItem }): JSX.Element => {
  const product = item.product;
  const discount = item.discountPercent;
  const oldPrice = product.price;
  const salePrice = item.salePrice || Math.max(Math.round(oldPrice * (1 - discount / 100)), 0);

  return (
    <Box className="promo-card" sx={{ width: '100%' }}>
      <Box className="promo-media">
        {discount ? <span className="discount-ribbon">Giảm {discount}%</span> : null}
        <Link
          to="/products/$productId"
          params={{ productId: product._id }}
          style={{ textDecoration: 'none', color: 'inherit' }}
        >
          <Box
            component="img"
            src={product.images?.[0]}
            alt={product.name}
            className="promo-image"
          />
        </Link>
        <Box className="promo-actions">
          <IconButton className="promo-action" size="small">
            <FavoriteBorderIcon fontSize="small" />
          </IconButton>
          <IconButton className="promo-action" size="small">
            <VisibilityIcon fontSize="small" />
          </IconButton>
          <IconButton className="promo-action" size="small">
            <CompareArrowsIcon fontSize="small" />
          </IconButton>
          <IconButton className="promo-action" size="small">
            <ShoppingCartIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>
      <Stack spacing={0.5} className="promo-body">
        <Link
          to="/products/$productId"
          params={{ productId: product._id }}
          style={{ textDecoration: 'none', color: 'inherit' }}
        >
          <Typography fontWeight={600} className="promo-title">
            {product.name}
          </Typography>
        </Link>
        <Typography variant="caption" color="text.secondary">
          {product.brand || 'Thương hiệu'}
        </Typography>
        <Stack direction="row" spacing={1} alignItems="baseline">
          <Typography fontWeight={700} color="var(--red-700)">
            {salePrice.toLocaleString()} VND
          </Typography>
          {oldPrice ? (
            <Typography variant="caption" className="promo-old-price">
              {oldPrice.toLocaleString()} VND
            </Typography>
          ) : null}
        </Stack>
        <Box className="promo-tags">
          {product.tags?.slice(0, 2).map((tag) => (
            <span key={tag} className="promo-tag">
              {tag}
            </span>
          ))}
          {product.tags && product.tags.length > 2 ? (
            <span className="promo-tag promo-tag--more">+{product.tags.length - 2}</span>
          ) : null}
        </Box>
      </Stack>
    </Box>
  );
};

const PromotionList = (): JSX.Element => {
  const { data } = useSuspenseQuery({
    queryKey: ['active-promotion-items'],
    queryFn: fetchActivePromotionItems
  });
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const items = useMemo(() => data.items, [data.items]);

  const scrollBy = (direction: number) => {
    const slider = sliderRef.current;
    if (!slider) return;
    slider.scrollBy({ left: direction * slider.clientWidth, behavior: 'smooth' });
  };

  return (
    <Box sx={{ position: 'relative' }}>
      <IconButton
        onClick={() => scrollBy(-1)}
        sx={{ position: 'absolute', left: -16, top: '40%', zIndex: 2, bgcolor: '#fff' }}
      >
        <ChevronLeftIcon />
      </IconButton>
      <IconButton
        onClick={() => scrollBy(1)}
        sx={{ position: 'absolute', right: -16, top: '40%', zIndex: 2, bgcolor: '#fff' }}
      >
        <ChevronRightIcon />
      </IconButton>

      <Box ref={sliderRef} className="promo-slider">
        {items.map((item) => (
          <Box key={`${item.promoId}-${item.product._id}`} className="promo-item">
            <PromotionCard item={item} />
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default PromotionList;
