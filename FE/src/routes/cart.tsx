import { createRoute } from '@tanstack/react-router';
import { Typography } from '@mui/material';
import { rootRoute } from '@/routes/__root';
import CartSummary from '@/features/cart/components/CartSummary';

const CartPage = (): JSX.Element => {
  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Giỏ hàng
      </Typography>
      <CartSummary />
    </div>
  );
};

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: '/cart',
  component: CartPage
});
