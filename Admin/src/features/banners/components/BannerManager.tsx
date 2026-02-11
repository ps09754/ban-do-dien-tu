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
import { useCallback, useState } from 'react';
import { queryClient } from '@/shared/lib/queryClient';
import { createBanner, deleteBanner, fetchBanners } from '../api/bannersApi';

const BannerManager = (): JSX.Element => {
  const { data } = useSuspenseQuery({ queryKey: ['banners'], queryFn: fetchBanners });
  const [type, setType] = useState<'hero' | 'promo' | 'category'>('hero');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [image, setImage] = useState('');
  const [link, setLink] = useState('');
  const [badge, setBadge] = useState('');
  const [order, setOrder] = useState(0);
  const [openCreate, setOpenCreate] = useState(false);

  const createMutation = useMutation({
    mutationFn: createBanner,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['banners'] });
      setTitle('');
      setSubtitle('');
      setImage('');
      setLink('');
      setBadge('');
      setOrder(0);
      setOpenCreate(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteBanner,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['banners'] });
    }
  });

  const handleSubmit = useCallback(() => {
    if (!image) return;
    createMutation.mutate({ type, title, subtitle, image, link, badge, order, isActive: true });
  }, [type, title, subtitle, image, link, badge, order, createMutation]);

  const typeLabel = (value: 'hero' | 'promo' | 'category'): string => {
    if (value === 'hero') return 'Banner chính';
    if (value === 'promo') return 'Khuyến mãi';
    return 'Danh mục';
  };

  return (
    <Stack spacing={2} sx={{ height: 'calc(100vh - 200px)' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h5" fontWeight={700}>
          Ảnh banner
        </Typography>
        <Button variant="contained" onClick={() => setOpenCreate(true)}>
          Tạo banner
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
                <TableCell>Tiêu đề</TableCell>
                <TableCell>Loại</TableCell>
                <TableCell>Thứ tự</TableCell>
                <TableCell align="right">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.items.map((banner) => (
                <TableRow key={banner._id} hover>
                  <TableCell>
                    <Box
                      component="img"
                      src={banner.image}
                      alt={banner.title}
                      sx={{ width: 96, height: 48, objectFit: 'cover', borderRadius: 2 }}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography fontWeight={600}>{banner.title || 'Banner'}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {banner.subtitle}
                    </Typography>
                  </TableCell>
                  <TableCell>{typeLabel(banner.type)}</TableCell>
                  <TableCell>{banner.order}</TableCell>
                  <TableCell align="right">
                    <Button size="small" color="error" onClick={() => deleteMutation.mutate(banner._id)}>
                      Xóa
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      <Dialog open={openCreate} onClose={() => setOpenCreate(false)} maxWidth="md" fullWidth>
        <DialogTitle>Tạo banner</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <TextField
              select
              label="Loại"
              value={type}
              onChange={(event) => setType(event.target.value as typeof type)}
              fullWidth
            >
              <MenuItem value="hero">Banner chính</MenuItem>
              <MenuItem value="promo">Khuyến mãi</MenuItem>
              <MenuItem value="category">Danh mục</MenuItem>
            </TextField>
            <TextField label="Tiêu đề" value={title} onChange={(event) => setTitle(event.target.value)} fullWidth />
            <TextField label="Mô tả" value={subtitle} onChange={(event) => setSubtitle(event.target.value)} fullWidth />
            <TextField label="Ảnh (URL)" value={image} onChange={(event) => setImage(event.target.value)} fullWidth />
            <TextField label="Liên kết" value={link} onChange={(event) => setLink(event.target.value)} fullWidth />
            <TextField label="Nhãn" value={badge} onChange={(event) => setBadge(event.target.value)} fullWidth />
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
            Lưu banner
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default BannerManager;
