const express = require('express');
const {
  listSales,
  getSale,
  createSale,
  updateSale,
  deleteSale
} = require('../controllers/saleController');

const router = express.Router();

router.get('/', listSales);
router.get('/:id', getSale);
router.post('/', createSale);
router.put('/:id', updateSale);
router.delete('/:id', deleteSale);

module.exports = router;
