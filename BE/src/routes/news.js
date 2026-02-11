const express = require('express');
const {
  listNews,
  getNews,
  createNews,
  updateNews,
  deleteNews
} = require('../controllers/newsController');

const router = express.Router();

router.get('/', listNews);
router.get('/:id', getNews);
router.post('/', createNews);
router.put('/:id', updateNews);
router.delete('/:id', deleteNews);

module.exports = router;
