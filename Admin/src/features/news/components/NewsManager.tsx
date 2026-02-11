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
import { createNews, deleteNews, fetchNews } from '../api/newsApi';

const NewsManager = (): JSX.Element => {
  const { data } = useSuspenseQuery({ queryKey: ['news'], queryFn: fetchNews });
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [image, setImage] = useState('');
  const [link, setLink] = useState('');
  const [order, setOrder] = useState(0);
  const [openCreate, setOpenCreate] = useState(false);

  const createMutation = useMutation({
    mutationFn: createNews,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['news'] });
      setTitle('');
      setSummary('');
      setImage('');
      setLink('');
      setOrder(0);
      setOpenCreate(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteNews,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['news'] });
    }
  });

  const handleSubmit = useCallback(() => {
    if (!title || !image) return;
    createMutation.mutate({ title, summary, image, link, order, isActive: true, publishedAt: new Date().toISOString() });
  }, [title, summary, image, link, order, createMutation]);

  return (
    <Stack spacing={2} sx={{ height: 'calc(100vh - 200px)' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h5" fontWeight={700}>
          Tin tức
        </Typography>
        <Button variant="contained" onClick={() => setOpenCreate(true)}>
          Tạo tin tức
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
                <TableCell>Tóm tắt</TableCell>
                <TableCell>Thứ tự</TableCell>
                <TableCell align="right">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.items.map((news) => (
                <TableRow key={news._id} hover>
                  <TableCell>
                    <Box
                      component="img"
                      src={news.image}
                      alt={news.title}
                      sx={{ width: 96, height: 56, borderRadius: 2, objectFit: 'cover' }}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography fontWeight={600}>{news.title}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {news.link || '-'}
                    </Typography>
                  </TableCell>
                  <TableCell>{news.summary}</TableCell>
                  <TableCell>{news.order}</TableCell>
                  <TableCell align="right">
                    <Button size="small" color="error" onClick={() => deleteMutation.mutate(news._id)}>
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
        <DialogTitle>Tạo tin tức</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <TextField label="Tiêu đề" value={title} onChange={(event) => setTitle(event.target.value)} fullWidth />
            <TextField
              label="Tóm tắt"
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              multiline
              minRows={2}
              fullWidth
            />
            <TextField label="Ảnh (URL)" value={image} onChange={(event) => setImage(event.target.value)} fullWidth />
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
            Lưu tin tức
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default NewsManager;
