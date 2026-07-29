const express = require('express');
const adminController = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

router.use(protect, restrictTo('admin'));

router.get('/stats', adminController.getDashboardStats);

router.get('/users', adminController.getAllUsers);
router.patch('/users/:id/role', adminController.updateUserRole);
router.patch('/users/:id/ban', adminController.toggleBanUser);
router.delete('/users/:id', adminController.deleteUser);

router.get('/listings', adminController.getAllListingsAdmin);
router.patch('/listings/:id/approve', adminController.approveListing);
router.patch('/listings/:id/reject', adminController.rejectListingAdmin);
router.patch('/listings/:id/suspend', adminController.suspendListing);
router.delete('/listings/:id', adminController.deleteListingAdmin);

router.get('/reviews/flagged', adminController.getFlaggedReviews);
router.patch('/reviews/:id/moderate', adminController.moderateReview);

router.get('/bookings', adminController.getAllBookingsAdmin);

module.exports = router;
