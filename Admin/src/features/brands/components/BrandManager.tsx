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
import { createBrand, deleteBrand, fetchBrands } from '../api/brandsApi';

const BrandManager = (): JSX.Element => {
  const { data } = useSuspenseQuery({ queryKey: ['brands'], queryFn: fetchBrands });
  const [name, setName] = useState('');
  const [logo, setLogo] = useState('');
  const [link, setLink] = useState('');
  const [order, setOrder] = useState(0);
  const [openCreate, setOpenCreate] = useState(false);

  const createMutation = useMutation({
    mutationFn: createBrand,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['brands'] });
      setName('');
      setLogo('');
      setLink('');
      setOrder(0);
      setOpenCreate(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteBrand,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['brands'] });
    }
  });

  const handleSubmit = useCallback(() => {
    if (!name || !logo) return;
    createMutation.mutate({ name, logo, link, order, isActive: true });
  }, [name, logo, link, order, createMutation]);

  return (
    <Stack spacing={2} sx={{ height: 'calc(100vh - 200px)' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h5" fontWeight={700}>
          Thương hiệu
        </Typography>
        <Button variant="contained" onClick={() => setOpenCreate(true)}>
          Tạo thương hiệu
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
                <TableCell>Logo</TableCell>
                <TableCell>Tên thương hiệu</TableCell>
                <TableCell>Thứ tự</TableCell>
                <TableCell align="right">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.items.map((brand) => (
                <TableRow key={brand._id} hover>
                  <TableCell>
                    <Box
                      component="img"
                      src={brand.logo}
                      alt={brand.name}
                      sx={{ width: 72, height: 36, objectFit: 'contain' }}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography fontWeight={600}>{brand.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {brand.link || '-'}
                    </Typography>
                  </TableCell>
                  <TableCell>{brand.order}</TableCell>
                  <TableCell align="right">
                    <Button size="small" color="error" onClick={() => deleteMutation.mutate(brand._id)}>
                      Xóa
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      <Dialog open={openCreate} onClose={() => setOpenCreate(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Tạo thương hiệu</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <TextField label="Tên" value={name} onChange={(event) => setName(event.target.value)} fullWidth />
            <TextField label="Logo (URL)" value={logo} onChange={(event) => setLogo(event.target.value)} fullWidth />
            <TextField label="Liên kết" value={link} onChange={(event) => setLink(event.target.value)} fullWidth />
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
            Lưu thương hiệu
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default BrandManager;
