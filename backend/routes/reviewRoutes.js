const express = require('express');
const reviewController = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, reviewController.createReview);
router.patch('/:id/reply', protect, reviewController.hostReply);
router.post('/:id/flag', protect, reviewController.flagReview);

module.exports = router;
