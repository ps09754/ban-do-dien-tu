const express = require('express');
const { financeReport, salesReport } = require('../controllers/reportController');

const router = express.Router();

router.get('/finance', financeReport);
router.get('/sales', salesReport);

module.exports = router;
