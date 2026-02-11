import {
  Box,
  Button,
  Chip,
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
import { createPromotion, deletePromotion, fetchPromotions } from '../api/promotionsApi';
import { fetchProducts } from '@/features/products/api/productsApi';
import type { Product, PromotionItem } from '~types';

const PromotionManager = (): JSX.Element => {
  const { data } = useSuspenseQuery({ queryKey: ['promotions'], queryFn: fetchPromotions });
  const { data: productData } = useSuspenseQuery({
    queryKey: ['products-select'],
    queryFn: () => fetchProducts(200)
  });
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [openCreate, setOpenCreate] = useState(false);
  const [openDetail, setOpenDetail] = useState(false);
  const [selectedPromotion, setSelectedPromotion] = useState<typeof data.items[number] | null>(null);
  const [items, setItems] = useState<PromotionItem[]>([{ product: '', discountPercent: 10 }]);

  const products = useMemo<Product[]>(() => productData.items, [productData]);

  const createMutation = useMutation({
    mutationFn: createPromotion,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['promotions'] });
      setName('');
      setStartDate('');
      setEndDate('');
      setItems([{ product: '', discountPercent: 10 }]);
      setOpenCreate(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deletePromotion,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['promotions'] });
    }
  });

  const handleSubmit = useCallback(() => {
    if (!name || !startDate || !endDate) return;
    const payloadItems = items
      .map((item) => ({
        product: item.product,
        discountPercent: Number(item.discountPercent)
      }))
      .filter((item) => item.product && item.discountPercent > 0);
    if (!payloadItems.length) return;
    createMutation.mutate({
      name,
      startDate,
      endDate,
      isActive: true,
      items: payloadItems
    });
  }, [name, startDate, endDate, items, createMutation]);

  const addRow = () => {
    setItems((prev) => [...prev, { product: '', discountPercent: 10 }]);
  };

  const removeRow = (index: number) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const updateRow = (index: number, key: keyof PromotionItem, value: string | number) => {
    setItems((prev) => prev.map((row, idx) => (idx === index ? { ...row, [key]: value } : row)));
  };

  const openDetailModal = (promo: (typeof data.items)[number]) => {
    setSelectedPromotion(promo);
    setOpenDetail(true);
  };

  const closeDetailModal = () => {
    setOpenDetail(false);
    setSelectedPromotion(null);
  };

  const now = Date.now();

  return (
    <Stack spacing={2} sx={{ height: 'calc(100vh - 200px)' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h5" fontWeight={700}>
          Khuyến mãi
        </Typography>
        <Button variant="contained" onClick={() => setOpenCreate(true)}>
          Tạo khuyến mãi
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
                <TableCell>Tên</TableCell>
                  <TableCell>Số sản phẩm</TableCell>
                  <TableCell>Giảm giá</TableCell>
                  <TableCell>Bắt đầu</TableCell>
                  <TableCell>Kết thúc</TableCell>
                  <TableCell align="right">Thao tác</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
              {data.items.map((promo) => (
                <TableRow
                  key={promo._id}
                  hover
                  onClick={() => openDetailModal(promo)}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell>
                    <Typography fontWeight={600}>{promo.name}</Typography>
                  </TableCell>
                  <TableCell>{promo.items?.length || 0}</TableCell>
                  <TableCell>
                    {promo.items?.length
                      ? `${Math.min(...promo.items.map((item) => item.discountPercent))}% - ${Math.max(
                          ...promo.items.map((item) => item.discountPercent)
                        )}%`
                      : '-'}
                  </TableCell>
                  <TableCell>{new Date(promo.startDate).toLocaleDateString()}</TableCell>
                  <TableCell>{new Date(promo.endDate).toLocaleDateString()}</TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      color="error"
                      onClick={(event) => {
                        event.stopPropagation();
                        deleteMutation.mutate(promo._id);
                      }}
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

      <Dialog open={openDetail} onClose={closeDetailModal} maxWidth="md" fullWidth>
        <DialogTitle>Chi tiết khuyến mãi</DialogTitle>
        <DialogContent dividers>
          {selectedPromotion ? (
            <Stack spacing={2}>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6" fontWeight={700}>
                    {selectedPromotion.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {new Date(selectedPromotion.startDate).toLocaleDateString()} -{' '}
                    {new Date(selectedPromotion.endDate).toLocaleDateString()}
                  </Typography>
                </Box>
                <Chip
                  label={
                    selectedPromotion.isActive &&
                    now >= new Date(selectedPromotion.startDate).getTime() &&
                    now <= new Date(selectedPromotion.endDate).getTime()
                      ? 'Đang áp dụng'
                      : 'Không hoạt động'
                  }
                  color={
                    selectedPromotion.isActive &&
                    now >= new Date(selectedPromotion.startDate).getTime() &&
                    now <= new Date(selectedPromotion.endDate).getTime()
                      ? 'success'
                      : 'default'
                  }
                  variant="outlined"
                />
              </Stack>

              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <Box sx={{ flex: 1, p: 2, borderRadius: 2, border: '1px solid #eee' }}>
                  <Typography variant="caption" color="text.secondary">
                    Số sản phẩm
                  </Typography>
                  <Typography fontWeight={700}>
                    {selectedPromotion.items?.length || 0}
                  </Typography>
                </Box>
                <Box sx={{ flex: 1, p: 2, borderRadius: 2, border: '1px solid #eee' }}>
                  <Typography variant="caption" color="text.secondary">
                    Khoảng giảm giá
                  </Typography>
                  <Typography fontWeight={700}>
                    {selectedPromotion.items?.length
                      ? `${Math.min(...selectedPromotion.items.map((item) => item.discountPercent))}% - ${Math.max(
                          ...selectedPromotion.items.map((item) => item.discountPercent)
                        )}%`
                      : '-'}
                  </Typography>
                </Box>
              </Stack>

              <Box sx={{ border: '1px solid #eee', borderRadius: 2, overflow: 'hidden' }}>
                <TableContainer sx={{ maxHeight: 360 }}>
                  <Table stickyHeader size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Sản phẩm</TableCell>
                        <TableCell>Hãng</TableCell>
                        <TableCell align="right">Giảm %</TableCell>
                        <TableCell align="right">Giá gốc</TableCell>
                        <TableCell align="right">Giá sau giảm</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {(selectedPromotion.items || []).map((item, index) => {
                        const product = typeof item.product === 'string' ? null : item.product;
                        const basePrice = product?.price ?? 0;
                        const salePrice =
                          basePrice > 0 ? Math.round(basePrice * (1 - item.discountPercent / 100)) : 0;
                        return (
                          <TableRow key={`${selectedPromotion._id}-${index}`}>
                            <TableCell>
                              <Stack spacing={0.5}>
                                <Typography fontWeight={600}>
                                  {product?.name || item.product}
                                </Typography>
                                {product?.sku ? (
                                  <Typography variant="caption" color="text.secondary">
                                    SKU: {product.sku}
                                  </Typography>
                                ) : null}
                              </Stack>
                            </TableCell>
                            <TableCell>{product?.brand || '-'}</TableCell>
                            <TableCell align="right">{item.discountPercent}%</TableCell>
                            <TableCell align="right">
                              {basePrice ? basePrice.toLocaleString() : '-'} VND
                            </TableCell>
                            <TableCell align="right">
                              {salePrice ? salePrice.toLocaleString() : '-'} VND
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            </Stack>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDetailModal}>Đóng</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openCreate} onClose={() => setOpenCreate(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Tạo khuyến mãi</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <TextField label="Tên" value={name} onChange={(event) => setName(event.target.value)} fullWidth />
            <Stack spacing={1}>
              <Typography fontWeight={600}>Danh sách sản phẩm</Typography>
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
                    label="Giảm %"
                    type="number"
                    value={row.discountPercent}
                    onChange={(event) => updateRow(index, 'discountPercent', Number(event.target.value))}
                    sx={{ minWidth: 140 }}
                  />
                  <Button color="error" onClick={() => removeRow(index)} disabled={items.length <= 1}>
                    Xóa
                  </Button>
                </Stack>
              ))}
              <Button variant="outlined" onClick={addRow}>
                Thêm sản phẩm
              </Button>
            </Stack>
            <TextField
              label="Ngày bắt đầu"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              fullWidth
            />
            <TextField
              label="Ngày kết thúc"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCreate(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={createMutation.isPending}>
            Lưu khuyến mãi
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default PromotionManager;
