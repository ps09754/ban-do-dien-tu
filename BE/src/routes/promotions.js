const express = require('express');
const {
  listPromotions,
  listActivePromotionItems,
  getPromotion,
  createPromotion,
  updatePromotion,
  deletePromotion
} = require('../controllers/promotionController');

const router = express.Router();

router.get('/', listPromotions);
router.get('/active-items', listActivePromotionItems);
router.get('/:id', getPromotion);
router.post('/', createPromotion);
router.put('/:id', updatePromotion);
router.delete('/:id', deletePromotion);

module.exports = router;
