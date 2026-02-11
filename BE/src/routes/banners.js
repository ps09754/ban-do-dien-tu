const express = require('express');
const {
  listBanners,
  getBanner,
  createBanner,
  updateBanner,
  deleteBanner
} = require('../controllers/bannerController');

const router = express.Router();

router.get('/', listBanners);
router.get('/:id', getBanner);
router.post('/', createBanner);
router.put('/:id', updateBanner);
router.delete('/:id', deleteBanner);

module.exports = router;
