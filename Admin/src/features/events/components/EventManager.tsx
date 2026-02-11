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
import { createEvent, deleteEvent, fetchEvents } from '../api/eventsApi';

const EventManager = (): JSX.Element => {
  const { data } = useSuspenseQuery({ queryKey: ['events'], queryFn: fetchEvents });
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [location, setLocation] = useState('');
  const [banner, setBanner] = useState('');
  const [openCreate, setOpenCreate] = useState(false);

  const createMutation = useMutation({
    mutationFn: createEvent,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['events'] });
      setTitle('');
      setDescription('');
      setStartDate('');
      setEndDate('');
      setLocation('');
      setBanner('');
      setOpenCreate(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteEvent,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['events'] });
    }
  });

  const handleSubmit = useCallback(() => {
    if (!title || !startDate || !endDate) return;
    createMutation.mutate({ title, description, startDate, endDate, location, banner, isActive: true });
  }, [title, description, startDate, endDate, location, banner, createMutation]);

  return (
    <Stack spacing={2} sx={{ height: 'calc(100vh - 200px)' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h5" fontWeight={700}>
          Sự kiện
        </Typography>
        <Button variant="contained" onClick={() => setOpenCreate(true)}>
          Tạo sự kiện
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
                <TableCell>Thời gian</TableCell>
                <TableCell>Địa điểm</TableCell>
                <TableCell align="right">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.items.map((event) => (
                <TableRow key={event._id} hover>
                  <TableCell>
                    {event.banner ? (
                      <Box
                        component="img"
                        src={event.banner}
                        alt={event.title}
                        sx={{ width: 72, height: 48, borderRadius: 2, objectFit: 'cover' }}
                      />
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <Typography fontWeight={600}>{event.title}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {event.description}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {new Date(event.startDate).toLocaleDateString()} - {new Date(event.endDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell>{event.location || '-'}</TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      color="error"
                      onClick={() => deleteMutation.mutate(event._id)}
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

      <Dialog open={openCreate} onClose={() => setOpenCreate(false)} maxWidth="md" fullWidth>
        <DialogTitle>Tạo sự kiện</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <TextField label="Tiêu đề" value={title} onChange={(event) => setTitle(event.target.value)} fullWidth />
            <TextField
              label="Mô tả"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              multiline
              minRows={2}
              fullWidth
            />
            <Stack spacing={2} direction={{ xs: 'column', md: 'row' }}>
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
            <TextField label="Địa điểm" value={location} onChange={(event) => setLocation(event.target.value)} fullWidth />
            <TextField
              label="Ảnh banner (URL)"
              value={banner}
              onChange={(event) => setBanner(event.target.value)}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCreate(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={createMutation.isPending}>
            Lưu sự kiện
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default EventManager;
