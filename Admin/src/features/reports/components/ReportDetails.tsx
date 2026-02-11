import { Box, Grid, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { useSuspenseQuery } from '@tanstack/react-query';
import { fetchFinanceReport, fetchSalesReportByPeriod, fetchSalesReportByProduct } from '../api/reportsApi';
import { fetchPurchases } from '@/features/purchases/api/purchasesApi';

const ReportDetails = (): JSX.Element => {
  const { data: finance } = useSuspenseQuery({ queryKey: ['report-finance'], queryFn: fetchFinanceReport });
  const { data: salesByDay } = useSuspenseQuery({
    queryKey: ['report-sales-day'],
    queryFn: () => fetchSalesReportByPeriod('day')
  });
  const { data: salesByProduct } = useSuspenseQuery({
    queryKey: ['report-sales-product'],
    queryFn: fetchSalesReportByProduct
  });
  const { data: purchases } = useSuspenseQuery({
    queryKey: ['report-purchases'],
    queryFn: fetchPurchases
  });

  const cardSx = {
    border: '1px solid #eee',
    borderRadius: 3,
    p: 2,
    bgcolor: '#fff',
    boxShadow: '0 8px 20px rgba(0,0,0,0.06)'
  } as const;

  return (
    <Stack spacing={3}>
      <Grid container spacing={2}>
        {[
          { label: 'Doanh thu', value: finance.totalIncome },
          { label: 'Chi phí', value: finance.totalExpense },
          { label: 'Lợi nhuận', value: finance.net }
        ].map((item) => (
          <Grid key={item.label} item xs={12} md={4}>
            <Box sx={cardSx}>
              <Typography variant="subtitle2" color="text.secondary">
                {item.label}
              </Typography>
              <Typography variant="h5" fontWeight={700}>
                {item.value.toLocaleString()} VND
              </Typography>
            </Box>
          </Grid>
        ))}
      </Grid>

      <Box sx={cardSx}>
        <Typography variant="h6" fontWeight={700} gutterBottom>
          Doanh số theo ngày
        </Typography>
        <TableContainer component={Paper} sx={{ boxShadow: 'none' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Ngày</TableCell>
                <TableCell>Đơn hàng</TableCell>
                <TableCell>Doanh thu</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {salesByDay.map((row) => (
                <TableRow key={row.period}>
                  <TableCell>{row.period}</TableCell>
                  <TableCell>{row.orders}</TableCell>
                  <TableCell>{row.revenue.toLocaleString()} VND</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Box sx={cardSx}>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Doanh số theo sản phẩm
            </Typography>
            <TableContainer component={Paper} sx={{ boxShadow: 'none' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Sản phẩm</TableCell>
                    <TableCell>Số lượng</TableCell>
                    <TableCell>Doanh thu</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {salesByProduct.map((row) => (
                    <TableRow key={row.productId}>
                      <TableCell>{row.productName}</TableCell>
                      <TableCell>{row.quantity}</TableCell>
                      <TableCell>{row.revenue.toLocaleString()} VND</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </Grid>
        <Grid item xs={12} md={6}>
          <Box sx={cardSx}>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Nhập hàng
            </Typography>
            <TableContainer component={Paper} sx={{ boxShadow: 'none' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Nhà cung cấp</TableCell>
                    <TableCell>Số sản phẩm</TableCell>
                    <TableCell>Tổng tiền</TableCell>
                    <TableCell>Ngày</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {purchases.items.map((invoice) => (
                    <TableRow key={invoice._id}>
                      <TableCell>{invoice.supplierName}</TableCell>
                      <TableCell>{invoice.items.length}</TableCell>
                      <TableCell>{invoice.totalCost.toLocaleString()} VND</TableCell>
                      <TableCell>
                        {invoice.date ? new Date(invoice.date).toLocaleDateString() : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </Grid>
      </Grid>
    </Stack>
  );
};

export default ReportDetails;
