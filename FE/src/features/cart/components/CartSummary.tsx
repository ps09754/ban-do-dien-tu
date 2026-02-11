import { Button, Card, CardContent, Stack, Typography } from '@mui/material';
import { useCart } from '../hooks/useCart';

const CartSummary = (): JSX.Element => {
  const { items, total, removeItem, clear } = useCart();

  return (
    <Card>
      <CardContent>
        <Stack spacing={2}>
          <Typography variant="h6">Giỏ hàng của bạn</Typography>
          {items.length === 0 ? (
            <Typography color="text.secondary">Giỏ hàng trống.</Typography>
          ) : (
            items.map((item) => (
              <Stack key={item.product._id} direction="row" justifyContent="space-between">
                <Typography>
                  {item.product.name} x {item.quantity}
                </Typography>
                <Button size="small" onClick={() => removeItem(item.product._id)}>
                  Xóa
                </Button>
              </Stack>
            ))
          )}
          <Typography variant="subtitle1" fontWeight={600}>
            Tổng: {total.toLocaleString()} VND
          </Typography>
          <Button variant="outlined" onClick={clear} disabled={items.length === 0}>
            Xóa giỏ hàng
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default CartSummary;
