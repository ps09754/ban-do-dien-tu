const express = require('express');
const {
  listFinance,
  getFinance,
  createFinance,
  updateFinance,
  deleteFinance
} = require('../controllers/financeController');

const router = express.Router();

router.get('/', listFinance);
router.get('/:id', getFinance);
router.post('/', createFinance);
router.put('/:id', updateFinance);
router.delete('/:id', deleteFinance);

module.exports = router;
