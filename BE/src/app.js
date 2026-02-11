require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { connectDb } = require('./config/db');
const { errorHandler } = require('./middleware/error');

const categoryRoutes = require('./routes/categories');
const productRoutes = require('./routes/products');
const purchaseRoutes = require('./routes/purchases');
const saleRoutes = require('./routes/sales');
const financeRoutes = require('./routes/finance');
const promotionRoutes = require('./routes/promotions');
const eventRoutes = require('./routes/events');
const reportRoutes = require('./routes/reports');
const bannerRoutes = require('./routes/banners');
const brandRoutes = require('./routes/brands');
const newsRoutes = require('./routes/news');
const homeRoutes = require('./routes/home');

const app = express();
const port = process.env.PORT || 4000;

const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin: allowedOrigins.length ? allowedOrigins : '*'
  })
);
app.use(morgan('dev'));
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/purchases', purchaseRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/promotions', promotionRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/home', homeRoutes);

app.use(errorHandler);

connectDb()
  .then(() => {
    app.listen(port, () => {
      // eslint-disable-next-line no-console
      console.log(`API running on http://localhost:${port}`);
    });
  })
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error('Failed to connect DB', err);
    process.exit(1);
  });
