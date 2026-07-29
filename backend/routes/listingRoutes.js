const express = require('express');
const listingController = require('../controllers/listingController');
const reviewController = require('../controllers/reviewController');
const { protect, restrictTo, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', listingController.getListings);
router.get('/mine', protect, restrictTo('host', 'admin'), listingController.getMyListings);
router.post('/upload-images', protect, restrictTo('host', 'admin'), upload.array('images', 10), listingController.uploadListingImages);

router.get('/:id', optionalAuth, listingController.getListing);
router.get('/:id/availability', listingController.checkAvailability);
router.get('/:listingId/reviews', reviewController.getListingReviews);

router.post('/', protect, restrictTo('host', 'admin'), listingController.createListing);
router.patch('/:id', protect, restrictTo('host', 'admin'), listingController.updateListing);
router.delete('/:id', protect, restrictTo('host', 'admin'), listingController.deleteListing);

module.exports = router;
