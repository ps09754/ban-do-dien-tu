import { Box, Grid, Stack, Typography } from '@mui/material';
import { useSuspenseQuery } from '@tanstack/react-query';
import { fetchFinanceReport, fetchSalesReportByPeriod, fetchSalesReportByProduct } from '../api/reportsApi';
import { fetchPurchases } from '@/features/purchases/api/purchasesApi';

const ReportDashboard = (): JSX.Element => {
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
    queryKey: ['purchases-dashboard'],
    queryFn: fetchPurchases
  });

  const totalOrders = salesByDay.reduce((sum, row) => sum + row.orders, 0);
  const totalItems = salesByProduct.reduce((sum, row) => sum + row.quantity, 0);
  const totalPurchase = purchases.items.reduce((sum, invoice) => sum + (invoice.totalCost || 0), 0);

  const cardSx = {
    border: '1px solid #eee',
    borderRadius: 3,
    p: 2,
    bgcolor: '#fff',
    boxShadow: '0 8px 20px rgba(0,0,0,0.06)'
  } as const;

  const buildChartSeries = (rows: { label: string; value: number }[]) => {
    const max = Math.max(...rows.map((row) => row.value), 1);
    return { rows, max };
  };

  const salesSeries = buildChartSeries(
    salesByDay.map((row) => ({
      label: row.period,
      value: row.revenue
    }))
  );

  const purchaseMap = new Map<string, number>();
  purchases.items.forEach((invoice) => {
    const key = invoice.date ? new Date(invoice.date).toISOString().slice(0, 10) : 'N/A';
    purchaseMap.set(key, (purchaseMap.get(key) || 0) + (invoice.totalCost || 0));
  });
  const purchaseSeries = buildChartSeries(
    Array.from(purchaseMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-10)
      .map(([label, value]) => ({ label, value }))
  );

  return (
    <Stack spacing={3}>
      <Grid container spacing={2}>
        {[
          { label: 'Doanh thu', value: finance.totalIncome },
          { label: 'Chi phí', value: finance.totalExpense },
          { label: 'Lợi nhuận', value: finance.net },
          { label: 'Đơn hàng', value: totalOrders }
        ].map((item) => (
          <Grid key={item.label} item xs={12} md={3}>
            <Box sx={cardSx}>
              <Typography variant="subtitle2" color="text.secondary">
                {item.label}
              </Typography>
              <Typography variant="h5" fontWeight={700}>
                {item.label === 'Đơn hàng' ? item.value.toLocaleString() : `${item.value.toLocaleString()} VND`}
              </Typography>
            </Box>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={8}>
          <Box sx={cardSx}>
            <Stack spacing={2}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="h6" fontWeight={700}>
                  Doanh số theo ngày
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Tổng {salesByDay.length} ngày
                </Typography>
              </Stack>
              <Box sx={{ height: 220, display: 'flex', alignItems: 'flex-end', gap: 1 }}>
                {salesSeries.rows.map((row) => (
                  <Box key={row.label} sx={{ flex: 1, textAlign: 'center' }}>
                    <Box
                      sx={{
                        height: `${(row.value / salesSeries.max) * 100}%`,
                        minHeight: 6,
                        bgcolor: '#111',
                        borderRadius: 1
                      }}
                      title={`${row.value.toLocaleString()} VND`}
                    />
                    <Typography variant="caption" color="text.secondary">
                      {row.label.slice(5)}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Stack>
          </Box>
        </Grid>
        <Grid item xs={12} md={4}>
          <Stack spacing={2}>
            <Box sx={cardSx}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Thu chi
              </Typography>
              <Stack spacing={1}>
                {[
                  { label: 'Thu', value: finance.totalIncome },
                  { label: 'Chi', value: finance.totalExpense }
                ].map((row) => (
                  <Stack key={row.label} spacing={0.5}>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography>{row.label}</Typography>
                      <Typography fontWeight={600}>{row.value.toLocaleString()} VND</Typography>
                    </Stack>
                    <Box
                      sx={{
                        height: 8,
                        bgcolor: '#f0f0f0',
                        borderRadius: 999,
                        overflow: 'hidden'
                      }}
                    >
                      <Box
                        sx={{
                          width: `${Math.min(
                            (row.value / Math.max(finance.totalIncome, finance.totalExpense, 1)) * 100,
                            100
                          )}%`,
                          height: '100%',
                          bgcolor: '#111'
                        }}
                      />
                    </Box>
                  </Stack>
                ))}
              </Stack>
            </Box>
            <Box sx={cardSx}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Nhập hàng
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tổng: {totalPurchase.toLocaleString()} VND
              </Typography>
              <Box sx={{ height: 120, display: 'flex', alignItems: 'flex-end', gap: 1, mt: 1 }}>
                {purchaseSeries.rows.map((row) => (
                  <Box key={row.label} sx={{ flex: 1 }}>
                    <Box
                      sx={{
                        height: `${(row.value / purchaseSeries.max) * 100}%`,
                        minHeight: 4,
                        bgcolor: '#111',
                        borderRadius: 1
                      }}
                      title={`${row.value.toLocaleString()} VND`}
                    />
                  </Box>
                ))}
              </Box>
            </Box>
            <Box sx={cardSx}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Sản phẩm bán chạy
              </Typography>
              <Stack spacing={1}>
                {salesByProduct.slice(0, 5).map((row) => (
                  <Stack key={row.productId} direction="row" justifyContent="space-between">
                    <Typography>{row.productName}</Typography>
                    <Typography fontWeight={600}>{row.quantity}</Typography>
                  </Stack>
                ))}
              </Stack>
            </Box>
            <Box sx={cardSx}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Tổng sản phẩm bán
              </Typography>
              <Typography variant="h4" fontWeight={700}>
                {totalItems.toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tính theo báo cáo sản phẩm
              </Typography>
            </Box>
          </Stack>
        </Grid>
      </Grid>
    </Stack>
  );
};

export default ReportDashboard;
