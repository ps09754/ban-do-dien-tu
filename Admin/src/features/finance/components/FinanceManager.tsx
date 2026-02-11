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
import { createFinance, deleteFinance, fetchFinance } from '../api/financeApi';

const FinanceManager = (): JSX.Element => {
  const { data } = useSuspenseQuery({ queryKey: ['finance'], queryFn: fetchFinance });
  const [type, setType] = useState<'income' | 'expense'>('income');
  const [amount, setAmount] = useState(0);
  const [category, setCategory] = useState('');
  const [note, setNote] = useState('');
  const [openCreate, setOpenCreate] = useState(false);

  const createMutation = useMutation({
    mutationFn: createFinance,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['finance'] });
      setAmount(0);
      setCategory('');
      setNote('');
      setOpenCreate(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteFinance,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['finance'] });
    }
  });

  const handleSubmit = useCallback(() => {
    if (!amount) return;
    createMutation.mutate({ type, amount: Number(amount), category, note });
  }, [type, amount, category, note, createMutation]);

  return (
    <Stack spacing={2} sx={{ height: 'calc(100vh - 200px)' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h5" fontWeight={700}>
          Thu chi
        </Typography>
        <Button variant="contained" onClick={() => setOpenCreate(true)}>
          Tạo ghi nhận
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
                <TableCell>Loại</TableCell>
                <TableCell>Số tiền</TableCell>
                <TableCell>Danh mục</TableCell>
                <TableCell>Ghi chú</TableCell>
                <TableCell>Ngày</TableCell>
                <TableCell align="right">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.items.map((record) => (
                <TableRow key={record._id} hover>
                  <TableCell>{record.type === 'income' ? 'Thu' : 'Chi'}</TableCell>
                  <TableCell>{record.amount.toLocaleString()} VND</TableCell>
                  <TableCell>{record.category || '-'}</TableCell>
                  <TableCell>{record.note || '-'}</TableCell>
                  <TableCell>
                    {record.date ? new Date(record.date).toLocaleDateString() : '-'}
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      color="error"
                      onClick={() => deleteMutation.mutate(record._id)}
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

      <Dialog open={openCreate} onClose={() => setOpenCreate(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Thêm thu/chi</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <TextField
              select
              label="Loại"
              value={type}
              onChange={(event) => setType(event.target.value as typeof type)}
              fullWidth
            >
              <MenuItem value="income">Thu</MenuItem>
              <MenuItem value="expense">Chi</MenuItem>
            </TextField>
            <TextField
              label="Số tiền"
              type="number"
              value={amount}
              onChange={(event) => setAmount(Number(event.target.value))}
              fullWidth
            />
            <TextField label="Danh mục" value={category} onChange={(event) => setCategory(event.target.value)} fullWidth />
            <TextField label="Ghi chú" value={note} onChange={(event) => setNote(event.target.value)} fullWidth />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCreate(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={createMutation.isPending}>
            Lưu ghi nhận
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default FinanceManager;
