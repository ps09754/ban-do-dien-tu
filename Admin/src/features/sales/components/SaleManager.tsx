import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import { useMutation, useSuspenseQuery } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import { queryClient } from '@/shared/lib/queryClient';
import { createSale, deleteSale, fetchSales } from '../api/salesApi';
import { fetchProducts } from '@/features/products/api/productsApi';
import type { Product, SaleItem } from '~types';

const SaleManager = (): JSX.Element => {
  const { data } = useSuspenseQuery({ queryKey: ['sales'], queryFn: fetchSales });
  const { data: productData } = useSuspenseQuery({
    queryKey: ['products-select'],
    queryFn: () => fetchProducts(200)
  });
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'transfer' | 'other'>('cash');
  const [openCreate, setOpenCreate] = useState(false);
  const [items, setItems] = useState<SaleItem[]>([
    { product: '', quantity: 1, price: 0, discount: 0 }
  ]);

  const products = useMemo<Product[]>(() => productData.items, [productData]);

  const createMutation = useMutation({
    mutationFn: createSale,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['sales'] });
      setCustomerName('');
      setItems([{ product: '', quantity: 1, price: 0, discount: 0 }]);
      setOpenCreate(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteSale,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['sales'] });
    }
  });

  const handleSubmit = useCallback(() => {
    const payloadItems = items
      .map((item) => ({
        product: item.product,
        quantity: Number(item.quantity),
        price: Number(item.price),
        discount: Number(item.discount || 0)
      }))
      .filter((item) => item.product && item.quantity > 0 && item.price >= 0);
    if (!payloadItems.length) return;

    createMutation.mutate({ customerName, items: payloadItems, paymentMethod });
  }, [customerName, items, paymentMethod, createMutation]);

  const addRow = () => {
    setItems((prev) => [...prev, { product: '', quantity: 1, price: 0, discount: 0 }]);
  };

  const removeRow = (index: number) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const updateRow = (index: number, key: keyof SaleItem, value: string | number) => {
    setItems((prev) =>
      prev.map((row, idx) => {
        if (idx !== index) return row;
        return { ...row, [key]: value };
      })
    );
  };

  return (
    <Stack spacing={2} sx={{ height: 'calc(100vh - 200px)' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h5" fontWeight={700}>
          Bán hàng
        </Typography>
        <Button variant="contained" onClick={() => setOpenCreate(true)}>
          Tạo đơn bán
        </Button>
      </Stack>

      <Box
        sx={{
          flex: 1,
          overflow: 'hidden',
          border: '1px solid #eee',
          borderRadius: 3,
          bgcolor: '#fff'
        }}
      >
        <TableContainer component={Paper} sx={{ height: '100%', boxShadow: 'none' }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>Khách hàng</TableCell>
                <TableCell>Số sản phẩm</TableCell>
                <TableCell>Tổng tiền</TableCell>
                <TableCell>Thanh toán</TableCell>
                <TableCell>Ngày</TableCell>
                <TableCell align="right">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.items.map((sale) => (
                <TableRow key={sale._id} hover>
                  <TableCell>
                    <Typography fontWeight={600}>{sale.customerName || 'Khách lẻ'}</Typography>
                  </TableCell>
                  <TableCell>{sale.items.length}</TableCell>
                  <TableCell>{sale.total.toLocaleString()} VND</TableCell>
                  <TableCell>
                    {sale.paymentMethod === 'cash'
                      ? 'Tiền mặt'
                      : sale.paymentMethod === 'card'
                        ? 'Thẻ'
                        : sale.paymentMethod === 'transfer'
                          ? 'Chuyển khoản'
                          : 'Khác'}
                  </TableCell>
                  <TableCell>{sale.date ? new Date(sale.date).toLocaleDateString() : '-'}</TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      color="error"
                      onClick={() => deleteMutation.mutate(sale._id)}
                      disabled={deleteMutation.isPending}
                    >
                      Xóa
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      <Dialog open={openCreate} onClose={() => setOpenCreate(false)} maxWidth="lg" fullWidth>
        <DialogTitle>Thêm đơn bán</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <TextField
              label="Khách hàng"
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              fullWidth
            />
            <TextField
              select
              label="Thanh toán"
              value={paymentMethod}
              onChange={(event) => setPaymentMethod(event.target.value as typeof paymentMethod)}
              fullWidth
            >
              <MenuItem value="cash">Tiền mặt</MenuItem>
              <MenuItem value="card">Thẻ</MenuItem>
              <MenuItem value="transfer">Chuyển khoản</MenuItem>
              <MenuItem value="other">Khác</MenuItem>
            </TextField>

            <Stack spacing={1}>
              <Typography fontWeight={600}>Danh sách hàng</Typography>
              {items.map((row, index) => (
                <Stack key={`${index}`} direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
                  <TextField
                    select
                    label="Sản phẩm"
                    value={row.product}
                    onChange={(event) => {
                      const productId = event.target.value;
                      updateRow(index, 'product', productId);
                      const selected = products.find((item) => item._id === productId);
                      if (selected && (!row.price || row.price === 0)) {
                        updateRow(index, 'price', selected.price);
                      }
                    }}
                    fullWidth
                  >
                    {products.map((product) => (
                      <MenuItem key={product._id} value={product._id}>
                        {product.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    label="Số lượng"
                    type="number"
                    value={row.quantity}
                    onChange={(event) => updateRow(index, 'quantity', Number(event.target.value))}
                    sx={{ minWidth: 130 }}
                  />
                  <TextField
                    label="Giá bán"
                    type="number"
                    value={row.price}
                    onChange={(event) => updateRow(index, 'price', Number(event.target.value))}
                    sx={{ minWidth: 150 }}
                  />
                  <TextField
                    label="Giảm giá"
                    type="number"
                    value={row.discount || 0}
                    onChange={(event) => updateRow(index, 'discount', Number(event.target.value))}
                    sx={{ minWidth: 130 }}
                  />
                  <Button color="error" onClick={() => removeRow(index)} disabled={items.length <= 1}>
                    Xóa
                  </Button>
                </Stack>
              ))}
              <Button variant="outlined" onClick={addRow}>
                Thêm dòng hàng
              </Button>
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCreate(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={createMutation.isPending}>
            Lưu đơn bán
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default SaleManager;
