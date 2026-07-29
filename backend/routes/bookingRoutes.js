const express = require('express');
const bookingController = require('../controllers/bookingController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/', bookingController.createBooking);
router.get('/mine', bookingController.getMyBookings);
router.get('/host', bookingController.getHostBookings);
router.get('/:id', bookingController.getBooking);
router.patch('/:id/confirm', bookingController.confirmBooking);
router.patch('/:id/reject', bookingController.rejectBooking);
router.patch('/:id/cancel', bookingController.cancelBooking);

module.exports = router;
