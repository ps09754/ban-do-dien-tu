import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
import { useCallback, useState } from 'react';
import { queryClient } from '@/shared/lib/queryClient';
import { createCategory, deleteCategory, fetchCategories, updateCategory } from '../api/categoriesApi';

const CategoryManager = (): JSX.Element => {
  const { data } = useSuspenseQuery({ queryKey: ['categories'], queryFn: fetchCategories });
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [label, setLabel] = useState('');
  const [bannerImage, setBannerImage] = useState('');
  const [order, setOrder] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    label: '',
    bannerImage: '',
    order: 0
  });

  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['categories'] });
      setName('');
      setDescription('');
      setLabel('');
      setBannerImage('');
      setOrder(0);
      setOpenCreate(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['categories'] });
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<typeof editForm> }) =>
      updateCategory(id, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['categories'] });
      setEditingId(null);
      setOpenEdit(false);
      setEditForm({ name: '', description: '', label: '', bannerImage: '', order: 0 });
    }
  });

  const handleSubmit = useCallback(() => {
    if (!name.trim()) return;
    createMutation.mutate({ name, description, label, bannerImage, order });
  }, [name, description, label, bannerImage, order, createMutation]);

  const startEdit = useCallback((id: string, current: typeof editForm) => {
    setEditingId(id);
    setOpenEdit(true);
    setEditForm(current);
  }, []);

  const handleUpdate = useCallback(() => {
    if (!editingId || !editForm.name.trim()) return;
    updateMutation.mutate({ id: editingId, payload: editForm });
  }, [editingId, editForm, updateMutation]);

  const cancelEdit = useCallback(() => {
    setEditingId(null);
    setOpenEdit(false);
    setEditForm({ name: '', description: '', label: '', bannerImage: '', order: 0 });
  }, []);

  return (
    <Stack spacing={2} sx={{ height: 'calc(100vh - 200px)' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h5" fontWeight={700}>
          Danh mục
        </Typography>
        <Button variant="contained" onClick={() => setOpenCreate(true)}>
          Tạo danh mục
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
                <TableCell>Tên danh mục</TableCell>
                <TableCell>Nhãn</TableCell>
                <TableCell>Thứ tự</TableCell>
                <TableCell align="right">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.items.map((category) => (
                <TableRow key={category._id} hover>
                  <TableCell>
                    {category.bannerImage ? (
                      <Box
                        component="img"
                        src={category.bannerImage}
                        alt={category.name}
                        sx={{ width: 64, height: 44, borderRadius: 2, objectFit: 'cover' }}
                      />
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <Typography fontWeight={600}>{category.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {category.description}
                    </Typography>
                  </TableCell>
                  <TableCell>{category.label}</TableCell>
                  <TableCell>{category.order}</TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Button
                        size="small"
                        onClick={() =>
                          startEdit(category._id, {
                            name: category.name,
                            description: category.description,
                            label: category.label,
                            bannerImage: category.bannerImage,
                            order: category.order
                          })
                        }
                        disabled={updateMutation.isPending}
                      >
                        Sửa
                      </Button>
                      <Button
                        size="small"
                        color="error"
                        onClick={() => deleteMutation.mutate(category._id)}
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

      <Dialog open={openCreate} onClose={() => setOpenCreate(false)} maxWidth="md" fullWidth>
        <DialogTitle>Thêm danh mục</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <TextField label="Tên" value={name} onChange={(event) => setName(event.target.value)} fullWidth />
            <TextField
              label="Mô tả"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              fullWidth
            />
            <TextField label="Nhãn" value={label} onChange={(event) => setLabel(event.target.value)} fullWidth />
            <TextField
              label="Ảnh banner (URL)"
              value={bannerImage}
              onChange={(event) => setBannerImage(event.target.value)}
              fullWidth
            />
            <TextField
              label="Thứ tự"
              type="number"
              value={order}
              onChange={(event) => setOrder(Number(event.target.value))}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCreate(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={createMutation.isPending}>
            Lưu danh mục
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openEdit} onClose={cancelEdit} maxWidth="md" fullWidth>
        <DialogTitle>Chỉnh sửa danh mục</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <TextField
              label="Tên"
              value={editForm.name}
              onChange={(event) => setEditForm((prev) => ({ ...prev, name: event.target.value }))}
              fullWidth
            />
            <TextField
              label="Mô tả"
              value={editForm.description}
              onChange={(event) => setEditForm((prev) => ({ ...prev, description: event.target.value }))}
              fullWidth
            />
            <TextField
              label="Nhãn"
              value={editForm.label}
              onChange={(event) => setEditForm((prev) => ({ ...prev, label: event.target.value }))}
              fullWidth
            />
            <TextField
              label="Ảnh banner"
              value={editForm.bannerImage}
              onChange={(event) => setEditForm((prev) => ({ ...prev, bannerImage: event.target.value }))}
              fullWidth
            />
            <TextField
              label="Thứ tự"
              type="number"
              value={editForm.order}
              onChange={(event) => setEditForm((prev) => ({ ...prev, order: Number(event.target.value) }))}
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

export default CategoryManager;
