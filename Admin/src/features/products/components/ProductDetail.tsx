import {
  Box,
  Button,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { useMutation, useSuspenseQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { fetchProductById, updateProduct } from '@/features/products/api/productsApi';
import { fetchCategories } from '@/features/categories/api/categoriesApi';
import type { Category, Product } from '~types';
import { queryClient } from '@/shared/lib/queryClient';

const parseList = (value: string): string[] =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

const parseLines = (value: string): string[] =>
  value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);

const parseSpecs = (value: string): { label: string; value: string }[] =>
  value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, ...rest] = line.split(/[:|]/);
      return { label: label.trim(), value: rest.join(':').trim() };
    })
    .filter((spec) => spec.label && spec.value);

const formatSpecs = (specs: { label: string; value: string }[] | undefined): string =>
  specs?.length ? specs.map((spec) => `${spec.label}: ${spec.value}`).join('\n') : '';

const ProductDetail = ({ productId }: { productId: string }): JSX.Element => {
  const navigate = useNavigate();
  const { data: product } = useSuspenseQuery({
    queryKey: ['product', productId],
    queryFn: () => fetchProductById(productId)
  });
  const { data: categoryData } = useSuspenseQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories
  });

  const categories = useMemo<Category[]>(() => categoryData.items, [categoryData]);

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

  useEffect(() => {
    const categoryId = typeof product.category === 'string' ? product.category : product.category?._id;
    setForm({
      name: product.name,
      sku: product.sku,
      category: categoryId || '',
      brand: product.brand,
      price: product.price,
      oldPrice: product.oldPrice,
      discountPercent: product.discountPercent,
      cost: product.cost,
      stock: product.stock,
      description: product.description || '',
      highlights: product.highlights?.join('\n') || '',
      specs: formatSpecs(product.specs),
      warrantyMonths: product.warrantyMonths || 12,
      origin: product.origin || '',
      tags: product.tags?.join(', ') || '',
      images: product.images?.join(', ') || ''
    });
  }, [product]);

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Product> }) => updateProduct(id, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['product', productId] });
      await queryClient.invalidateQueries({ queryKey: ['products'] });
    }
  });

  const handleChange = useCallback(
    (field: keyof typeof form) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
    },
    []
  );

  const handleSubmit = useCallback(() => {
    if (!form.name || !form.category) return;
    updateMutation.mutate({
      id: productId,
      payload: {
        name: form.name,
        sku: form.sku,
        category: form.category,
        brand: form.brand,
        price: Number(form.price),
        oldPrice: Number(form.oldPrice),
        discountPercent: Number(form.discountPercent),
        cost: Number(form.cost),
        stock: Number(form.stock),
        description: form.description,
        highlights: parseLines(form.highlights),
        specs: parseSpecs(form.specs),
        warrantyMonths: Number(form.warrantyMonths),
        origin: form.origin,
        tags: parseList(form.tags),
        images: parseList(form.images)
      }
    });
  }, [form, productId, updateMutation]);

  const primaryImage = parseList(form.images)[0] || product.images?.[0];

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Stack spacing={0.5}>
          <Typography variant="h5" fontWeight={700}>
            Chi tiết sản phẩm
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Cập nhật thông tin sản phẩm
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" onClick={() => navigate({ to: '/products' })}>
            Quay lại
          </Button>
          <Button variant="contained" onClick={handleSubmit} disabled={updateMutation.isPending}>
            Lưu thay đổi
          </Button>
        </Stack>
      </Stack>

      <Paper sx={{ p: 3, borderRadius: 3, border: '1px solid #eee' }}>
        <Stack spacing={3} direction={{ xs: 'column', lg: 'row' }}>
          <Box sx={{ width: { xs: '100%', lg: 280 } }}>
            <Box
              sx={{
                borderRadius: 3,
                border: '1px solid #eee',
                overflow: 'hidden',
                width: '100%',
                height: 220,
                bgcolor: '#f7f7f7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {primaryImage ? (
                <Box
                  component="img"
                  src={primaryImage}
                  alt={form.name}
                  sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <Typography variant="caption" color="text.secondary">
                  Chưa có ảnh
                </Typography>
              )}
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              Ảnh đại diện lấy từ URL đầu tiên
            </Typography>
          </Box>

          <Stack spacing={2} flex={1}>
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
              <TextField
                label="Bảo hành (tháng)"
                type="number"
                value={form.warrantyMonths}
                onChange={handleChange('warrantyMonths')}
                fullWidth
              />
              <TextField label="Xuất xứ" value={form.origin} onChange={handleChange('origin')} fullWidth />
            </Stack>

            <TextField
              label="Mô tả"
              value={form.description}
              onChange={handleChange('description')}
              multiline
              minRows={2}
            />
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
        </Stack>
      </Paper>
    </Stack>
  );
};

export default ProductDetail;
