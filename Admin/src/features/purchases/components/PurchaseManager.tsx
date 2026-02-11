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
import { createPurchase, deletePurchase, fetchPurchases } from '../api/purchasesApi';
import { fetchProducts } from '@/features/products/api/productsApi';
import type { PurchaseItem, Product } from '~types';

const PurchaseManager = (): JSX.Element => {
  const { data } = useSuspenseQuery({ queryKey: ['purchases'], queryFn: fetchPurchases });
  const { data: productData } = useSuspenseQuery({
    queryKey: ['products-select'],
    queryFn: () => fetchProducts(200)
  });
  const [supplierName, setSupplierName] = useState('');
  const [note, setNote] = useState('');
  const [openCreate, setOpenCreate] = useState(false);
  const [items, setItems] = useState<PurchaseItem[]>([
    { product: '', quantity: 1, cost: 0 }
  ]);

  const products = useMemo<Product[]>(() => productData.items, [productData]);

  const createMutation = useMutation({
    mutationFn: createPurchase,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['purchases'] });
      setSupplierName('');
      setNote('');
      setItems([{ product: '', quantity: 1, cost: 0 }]);
      setOpenCreate(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deletePurchase,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['purchases'] });
    }
  });

  const handleSubmit = useCallback(() => {
    if (!supplierName.trim()) return;
    const payloadItems = items
      .map((item) => ({
        product: item.product,
        quantity: Number(item.quantity),
        cost: Number(item.cost)
      }))
      .filter((item) => item.product && item.quantity > 0 && item.cost >= 0);
    if (!payloadItems.length) return;
    createMutation.mutate({ supplierName, items: payloadItems, note });
  }, [supplierName, items, note, createMutation]);

  const addRow = () => {
    setItems((prev) => [...prev, { product: '', quantity: 1, cost: 0 }]);
  };

  const removeRow = (index: number) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const updateRow = (index: number, key: keyof PurchaseItem, value: string | number) => {
    setItems((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [key]: value } : row))
    );
  };

  return (
    <Stack spacing={2} sx={{ height: 'calc(100vh - 200px)' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h5" fontWeight={700}>
          Nhập hàng
        </Typography>
        <Button variant="contained" onClick={() => setOpenCreate(true)}>
          Tạo hóa đơn nhập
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
                <TableCell>Nhà cung cấp</TableCell>
                <TableCell>Số sản phẩm</TableCell>
                <TableCell>Tổng tiền</TableCell>
                <TableCell>Ngày nhập</TableCell>
                <TableCell>Ghi chú</TableCell>
                <TableCell align="right">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.items.map((invoice) => (
                <TableRow key={invoice._id} hover>
                  <TableCell>
                    <Typography fontWeight={600}>{invoice.supplierName}</Typography>
                  </TableCell>
                  <TableCell>{invoice.items.length}</TableCell>
                  <TableCell>{invoice.totalCost.toLocaleString()} VND</TableCell>
                  <TableCell>
                    {invoice.date ? new Date(invoice.date).toLocaleDateString() : '-'}
                  </TableCell>
                  <TableCell>{invoice.note || '-'}</TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      color="error"
                      onClick={() => deleteMutation.mutate(invoice._id)}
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
        <DialogTitle>Thêm hóa đơn nhập</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <TextField
              label="Nhà cung cấp"
              value={supplierName}
              onChange={(event) => setSupplierName(event.target.value)}
              fullWidth
            />
            <Stack spacing={1}>
              <Typography fontWeight={600}>Danh sách hàng hóa</Typography>
              {items.map((row, index) => (
                <Stack key={`${index}`} direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
                  <TextField
                    select
                    label="Sản phẩm"
                    value={row.product}
                    onChange={(event) => updateRow(index, 'product', event.target.value)}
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
                    sx={{ minWidth: 140 }}
                  />
                  <TextField
                    label="Giá nhập"
                    type="number"
                    value={row.cost}
                    onChange={(event) => updateRow(index, 'cost', Number(event.target.value))}
                    sx={{ minWidth: 160 }}
                  />
                  <Button
                    color="error"
                    onClick={() => removeRow(index)}
                    disabled={items.length <= 1}
                  >
                    Xóa
                  </Button>
                </Stack>
              ))}
              <Button variant="outlined" onClick={addRow}>
                Thêm dòng hàng
              </Button>
            </Stack>
            <TextField
              label="Ghi chú"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCreate(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={createMutation.isPending}>
            Lưu hóa đơn
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default PurchaseManager;
