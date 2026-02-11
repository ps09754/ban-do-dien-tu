import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  SelectChangeEvent,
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
import type { ChangeEvent } from 'react';
import { queryClient } from '@/shared/lib/queryClient';
import { createProduct, deleteProduct, fetchProducts, updateProduct } from '../api/productsApi';
import { fetchCategories } from '@/features/categories/api/categoriesApi';
import type { Category, Product } from '~types';
import { useNavigate } from '@tanstack/react-router';

const parseList = (value: string): string[] => {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

const parseLines = (value: string): string[] => {
  return value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);
};

const parseSpecs = (value: string): { label: string; value: string }[] => {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, ...rest] = line.split(/[:|]/);
      return { label: label.trim(), value: rest.join(':').trim() };
    })
    .filter((spec) => spec.label && spec.value);
};

const formatSpecs = (specs: { label: string; value: string }[] | undefined): string => {
  if (!specs?.length) return '';
  return specs.map((spec) => `${spec.label}: ${spec.value}`).join('\n');
};

const ProductManager = (): JSX.Element => {
  const navigate = useNavigate();
  const { data: productData } = useSuspenseQuery({
    queryKey: ['products'],
    queryFn: fetchProducts
  });
  const { data: categoryData } = useSuspenseQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories
  });

  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: '',
    brand: '',
    price: 0,
    oldPrice: 0,
    discountPercent: 0,
    cost: 0,
    stock: 0,
    description: '',
    highlights: '',
    specs: '',
    warrantyMonths: 12,
    origin: '',
    tags: '',
    images: ''
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    category: '',
    brand: '',
    price: 0,
    oldPrice: 0,
    discountPercent: 0,
    stock: 0,
    highlights: '',
    specs: '',
    warrantyMonths: 12,
    origin: '',
    tags: '',
    images: ''
  });

  const categories = useMemo<Category[]>(() => categoryData.items, [categoryData]);

  const createMutation = useMutation({
    mutationFn: createProduct,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['products'] });
      setForm({
        name: '',
        sku: '',
        category: '',
        brand: '',
        price: 0,
        oldPrice: 0,
        discountPercent: 0,
        cost: 0,
        stock: 0,
        description: '',
        highlights: '',
        specs: '',
        warrantyMonths: 12,
        origin: '',
        tags: '',
        images: ''
      });
      setOpenCreate(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['products'] });
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<typeof editForm> }) =>
      updateProduct(id, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['products'] });
      setEditingId(null);
      setOpenEdit(false);
      setEditForm({
        name: '',
        category: '',
        brand: '',
        price: 0,
        oldPrice: 0,
        discountPercent: 0,
        stock: 0,
        highlights: '',
        specs: '',
        warrantyMonths: 12,
        origin: '',
        tags: '',
        images: ''
      });
    }
  });

  const handleChange = useCallback(
    (field: keyof typeof form) =>
      (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | SelectChangeEvent<string>) => {
        setForm((prev) => ({ ...prev, [field]: event.target.value }));
      },
    []
  );

  const handleSubmit = useCallback(() => {
    if (!form.name || !form.sku || !form.category) return;
    createMutation.mutate({
      ...form,
      price: Number(form.price),
      oldPrice: Number(form.oldPrice),
      discountPercent: Number(form.discountPercent),
      cost: Number(form.cost),
      stock: Number(form.stock),
      category: form.category,
      highlights: parseLines(form.highlights),
      specs: parseSpecs(form.specs),
      warrantyMonths: Number(form.warrantyMonths),
      origin: form.origin,
      tags: parseList(form.tags),
      images: parseList(form.images)
    });
  }, [form, createMutation]);

  const startEdit = useCallback((product: Product) => {
    setEditingId(product._id);
    setOpenEdit(true);
    setEditForm({
      name: product.name,
      category: typeof product.category === 'string' ? product.category : product.category._id,
      brand: product.brand,
      price: product.price,
      oldPrice: product.oldPrice,
      discountPercent: product.discountPercent,
      stock: product.stock,
      highlights: product.highlights?.join('\n') || '',
      specs: formatSpecs(product.specs),
      warrantyMonths: product.warrantyMonths || 12,
      origin: product.origin || '',
      tags: product.tags?.join(', ') || '',
      images: product.images?.join(', ') || ''
    });
  }, []);

  const handleEditChange = useCallback(
    (field: keyof typeof editForm) =>
      (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | SelectChangeEvent<string>) => {
        setEditForm((prev) => ({ ...prev, [field]: event.target.value }));
      },
    []
  );

  const handleUpdate = useCallback(() => {
    if (!editingId || !editForm.name || !editForm.category) return;
    updateMutation.mutate({
      id: editingId,
      payload: {
        name: editForm.name,
        category: editForm.category,
        brand: editForm.brand,
        price: Number(editForm.price),
        oldPrice: Number(editForm.oldPrice),
        discountPercent: Number(editForm.discountPercent),
        stock: Number(editForm.stock),
        highlights: parseLines(editForm.highlights),
        specs: parseSpecs(editForm.specs),
        warrantyMonths: Number(editForm.warrantyMonths),
        origin: editForm.origin,
        tags: parseList(editForm.tags),
        images: parseList(editForm.images)
      }
    });
  }, [editingId, editForm, updateMutation]);

  const cancelEdit = useCallback(() => {
    setEditingId(null);
    setOpenEdit(false);
    setEditForm({
      name: '',
      category: '',
      brand: '',
      price: 0,
      oldPrice: 0,
      discountPercent: 0,
      stock: 0,
      highlights: '',
      specs: '',
      warrantyMonths: 12,
      origin: '',
      tags: '',
      images: ''
    });
  }, []);

  return (
    <Stack spacing={2} sx={{ height: 'calc(100vh - 200px)' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h5" fontWeight={700}>
          Sản phẩm
        </Typography>
        <Button variant="contained" onClick={() => setOpenCreate(true)}>
          Tạo sản phẩm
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
                <TableCell>Ảnh</TableCell>
                <TableCell>Tên sản phẩm</TableCell>
                <TableCell>Danh mục</TableCell>
                <TableCell>Giá</TableCell>
                <TableCell>Tồn kho</TableCell>
                <TableCell align="right">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {productData.items.map((product) => (
                <TableRow
                  key={product._id}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => navigate({ to: '/products/$productId', params: { productId: product._id } })}
                >
                  <TableCell>
                    {product.images?.[0] ? (
                      <Box
                        component="img"
                        src={product.images[0]}
                        alt={product.name}
                        sx={{ width: 48, height: 48, borderRadius: 2, objectFit: 'cover' }}
                      />
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <Typography fontWeight={600}>{product.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {product.brand}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {typeof product.category === 'string' ? 'Danh mục' : product.category?.name}
                  </TableCell>
                  <TableCell>{product.price.toLocaleString()} VND</TableCell>
                  <TableCell>{product.stock}</TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Button
                        size="small"
                        onClick={(event) => {
                          event.stopPropagation();
                          startEdit(product);
                        }}
                        disabled={updateMutation.isPending}
                      >
                        Sửa
                      </Button>
                      <Button
                        size="small"
                        color="error"
                        onClick={(event) => {
                          event.stopPropagation();
                          deleteMutation.mutate(product._id);
                        }}
                        disabled={deleteMutation.isPending}
                      >
                        Xóa
                      </Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      <Dialog open={openCreate} onClose={() => setOpenCreate(false)} maxWidth="lg" fullWidth>
        <DialogTitle>Thêm sản phẩm</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Stack spacing={2} direction={{ xs: 'column', md: 'row' }}>
              <TextField label="Tên" value={form.name} onChange={handleChange('name')} fullWidth />
              <TextField label="Mã SKU" value={form.sku} onChange={handleChange('sku')} fullWidth />
              <TextField
                select
                label="Danh mục"
                value={form.category}
                onChange={handleChange('category')}
                fullWidth
              >
                {categories.map((category) => (
                  <MenuItem key={category._id} value={category._id}>
                    {category.name}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <Stack spacing={2} direction={{ xs: 'column', md: 'row' }}>
              <TextField label="Thương hiệu" value={form.brand} onChange={handleChange('brand')} fullWidth />
              <TextField
                label="Giá bán"
                type="number"
                value={form.price}
                onChange={handleChange('price')}
                fullWidth
              />
              <TextField
                label="Giá gốc"
                type="number"
                value={form.oldPrice}
                onChange={handleChange('oldPrice')}
                fullWidth
              />
              <TextField
                label="Giảm %"
                type="number"
                value={form.discountPercent}
                onChange={handleChange('discountPercent')}
                fullWidth
              />
            </Stack>
            <Stack spacing={2} direction={{ xs: 'column', md: 'row' }}>
              <TextField
                label="Giá vốn"
                type="number"
                value={form.cost}
                onChange={handleChange('cost')}
                fullWidth
              />
              <TextField
                label="Tồn kho"
                type="number"
                value={form.stock}
                onChange={handleChange('stock')}
                fullWidth
              />
            </Stack>
            <TextField
              label="Mô tả"
              value={form.description}
              onChange={handleChange('description')}
              multiline
              minRows={2}
            />
            <Stack spacing={2} direction={{ xs: 'column', md: 'row' }}>
              <TextField label="Xuất xứ" value={form.origin} onChange={handleChange('origin')} fullWidth />
              <TextField
                label="Bảo hành (tháng)"
                type="number"
                value={form.warrantyMonths}
                onChange={handleChange('warrantyMonths')}
                fullWidth
              />
            </Stack>
            <TextField
              label="Điểm nổi bật (mỗi dòng một ý)"
              value={form.highlights}
              onChange={handleChange('highlights')}
              multiline
              minRows={3}
            />
            <TextField
              label="Thông số kỹ thuật (mỗi dòng: Tên: Giá trị)"
              value={form.specs}
              onChange={handleChange('specs')}
              multiline
              minRows={4}
            />
            <TextField
              label="Thẻ (cách nhau bởi dấu phẩy)"
              value={form.tags}
              onChange={handleChange('tags')}
              fullWidth
            />
            <TextField
              label="Ảnh (URL, cách nhau bởi dấu phẩy)"
              value={form.images}
              onChange={handleChange('images')}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCreate(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={createMutation.isPending}>
            Lưu sản phẩm
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openEdit} onClose={cancelEdit} maxWidth="lg" fullWidth>
        <DialogTitle>Chỉnh sửa sản phẩm</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Stack spacing={2} direction={{ xs: 'column', md: 'row' }}>
              <TextField label="Tên" value={editForm.name} onChange={handleEditChange('name')} fullWidth />
              <TextField
                select
                label="Danh mục"
                value={editForm.category}
                onChange={handleEditChange('category')}
                fullWidth
              >
                {categories.map((category) => (
                  <MenuItem key={category._id} value={category._id}>
                    {category.name}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <Stack spacing={2} direction={{ xs: 'column', md: 'row' }}>
              <TextField label="Thương hiệu" value={editForm.brand} onChange={handleEditChange('brand')} fullWidth />
              <TextField
                label="Giá bán"
                type="number"
                value={editForm.price}
                onChange={handleEditChange('price')}
                fullWidth
              />
              <TextField
                label="Giá gốc"
                type="number"
                value={editForm.oldPrice}
                onChange={handleEditChange('oldPrice')}
                fullWidth
              />
              <TextField
                label="Giảm %"
                type="number"
                value={editForm.discountPercent}
                onChange={handleEditChange('discountPercent')}
                fullWidth
              />
            </Stack>
            <Stack spacing={2} direction={{ xs: 'column', md: 'row' }}>
              <TextField
                label="Tồn kho"
                type="number"
                value={editForm.stock}
                onChange={handleEditChange('stock')}
                fullWidth
              />
            </Stack>
            <Stack spacing={2} direction={{ xs: 'column', md: 'row' }}>
              <TextField label="Xuất xứ" value={editForm.origin} onChange={handleEditChange('origin')} fullWidth />
              <TextField
                label="Bảo hành (tháng)"
                type="number"
                value={editForm.warrantyMonths}
                onChange={handleEditChange('warrantyMonths')}
                fullWidth
              />
            </Stack>
            <TextField
              label="Điểm nổi bật (mỗi dòng một ý)"
              value={editForm.highlights}
              onChange={handleEditChange('highlights')}
              multiline
              minRows={3}
            />
            <TextField
              label="Thông số kỹ thuật (mỗi dòng: Tên: Giá trị)"
              value={editForm.specs}
              onChange={handleEditChange('specs')}
              multiline
              minRows={4}
            />
            <TextField
              label="Thẻ (cách nhau bởi dấu phẩy)"
              value={editForm.tags}
              onChange={handleEditChange('tags')}
              fullWidth
            />
            <TextField
              label="Ảnh (URL, cách nhau bởi dấu phẩy)"
              value={editForm.images}
              onChange={handleEditChange('images')}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={cancelEdit}>Hủy</Button>
          <Button variant="contained" onClick={handleUpdate} disabled={updateMutation.isPending}>
            Cập nhật
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default ProductManager;
