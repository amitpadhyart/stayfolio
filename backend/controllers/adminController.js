const User = require('../models/User');
const Listing = require('../models/Listing');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

exports.getDashboardStats = catchAsync(async (req, res, next) => {
  const [userCount, hostCount, listingCount, bookingCount, reviewCount, revenueAgg] = await Promise.all([
    User.countDocuments({ deletedAt: null }),
    User.countDocuments({ role: 'host', deletedAt: null }),
    Listing.countDocuments({ deletedAt: null }),
    Booking.countDocuments(),
    Review.countDocuments({ deletedAt: null }),
    Booking.aggregate([
      { $match: { status: { $in: ['confirmed', 'completed'] } } },
      { $group: { _id: null, total: { $sum: '$priceBreakdown.total' } } },
    ]),
  ]);

  const bookingsByMonth = await Booking.aggregate([
    { $match: { createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)) } } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        count: { $sum: 1 },
        revenue: { $sum: '$priceBreakdown.total' },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  const pendingListings = await Listing.countDocuments({ status: 'pending_review' });
  const flaggedReviews = await Review.countDocuments({ isFlagged: true, deletedAt: null });

  res.status(200).json({
    status: 'success',
    data: {
      userCount,
      hostCount,
      listingCount,
      bookingCount,
      reviewCount,
      totalRevenue: revenueAgg[0]?.total || 0,
      bookingsByMonth,
      pendingListings,
      flaggedReviews,
    },
  });
});

exports.getAllUsers = catchAsync(async (req, res, next) => {
  const { role, search, page = 1, limit = 20 } = req.query;
  const filter = { deletedAt: null };
  if (role) filter.role = role;
  if (search) {
    filter.$or = [
      { firstName: new RegExp(search, 'i') },
      { lastName: new RegExp(search, 'i') },
      { email: new RegExp(search, 'i') },
    ];
  }

  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find(filter).sort('-createdAt').skip(skip).limit(Number(limit)),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    status: 'success',
    results: users.length,
    pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / limit) },
    data: { users: users.map((u) => u.toSafeObject()) },
  });
});

exports.updateUserRole = catchAsync(async (req, res, next) => {
  const { role } = req.body;
  if (!['guest', 'host', 'admin'].includes(role)) {
    return next(new AppError('Invalid role.', 400));
  }
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) return next(new AppError('User not found.', 404));
  res.status(200).json({ status: 'success', data: { user: user.toSafeObject() } });
});

exports.toggleBanUser = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new AppError('User not found.', 404));

  user.isBanned = !user.isBanned;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({ status: 'success', data: { user: user.toSafeObject() } });
});

exports.deleteUser = catchAsync(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.params.id, { deletedAt: new Date(), isActive: false });
  if (!user) return next(new AppError('User not found.', 404));
  res.status(204).json({ status: 'success', data: null });
});

exports.getAllListingsAdmin = catchAsync(async (req, res, next) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = { deletedAt: null };
  if (status) filter.status = status;

  const skip = (page - 1) * limit;
  const [listings, total] = await Promise.all([
    Listing.find(filter).sort('-createdAt').skip(skip).limit(Number(limit)).populate('host', 'firstName lastName email'),
    Listing.countDocuments(filter),
  ]);

  res.status(200).json({
    status: 'success',
    results: listings.length,
    pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / limit) },
    data: { listings },
  });
});

exports.approveListing = catchAsync(async (req, res, next) => {
  const listing = await Listing.findByIdAndUpdate(
    req.params.id,
    { status: 'published', rejectionReason: '' },
    { new: true }
  );
  if (!listing) return next(new AppError('Listing not found.', 404));

  await Notification.create({
    recipient: listing.host,
    type: 'listing_approved',
    title: 'Listing approved',
    message: `Your listing "${listing.title}" has been approved and is now live.`,
    link: `/listings/${listing._id}`,
  });

  res.status(200).json({ status: 'success', data: { listing } });
});

exports.rejectListingAdmin = catchAsync(async (req, res, next) => {
  const listing = await Listing.findByIdAndUpdate(
    req.params.id,
    { status: 'rejected', rejectionReason: req.body.reason || 'Did not meet guidelines' },
    { new: true }
  );
  if (!listing) return next(new AppError('Listing not found.', 404));

  await Notification.create({
    recipient: listing.host,
    type: 'listing_rejected',
    title: 'Listing rejected',
    message: `Your listing "${listing.title}" was rejected: ${listing.rejectionReason}`,
    link: `/host/listings/${listing._id}`,
  });

  res.status(200).json({ status: 'success', data: { listing } });
});

exports.suspendListing = catchAsync(async (req, res, next) => {
  const listing = await Listing.findByIdAndUpdate(req.params.id, { status: 'suspended' }, { new: true });
  if (!listing) return next(new AppError('Listing not found.', 404));
  res.status(200).json({ status: 'success', data: { listing } });
});

exports.deleteListingAdmin = catchAsync(async (req, res, next) => {
  const listing = await Listing.findByIdAndUpdate(req.params.id, { deletedAt: new Date(), isActive: false });
  if (!listing) return next(new AppError('Listing not found.', 404));
  res.status(204).json({ status: 'success', data: null });
});

exports.getFlaggedReviews = catchAsync(async (req, res, next) => {
  const reviews = await Review.find({ isFlagged: true, deletedAt: null })
    .populate('author', 'firstName lastName')
    .populate('listing', 'title');
  res.status(200).json({ status: 'success', results: reviews.length, data: { reviews } });
});

exports.moderateReview = catchAsync(async (req, res, next) => {
  const { action } = req.body; // 'hide' | 'unflag' | 'delete'
  const review = await Review.findById(req.params.id);
  if (!review) return next(new AppError('Review not found.', 404));

  if (action === 'hide') review.isHidden = true;
  if (action === 'unflag') {
    review.isFlagged = false;
    review.flagReason = '';
  }
  if (action === 'delete') review.deletedAt = new Date();

  await review.save();
  await review.constructor.recalcListingRatings(review.listing);

  res.status(200).json({ status: 'success', data: { review } });
});

exports.getAllBookingsAdmin = catchAsync(async (req, res, next) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const skip = (page - 1) * limit;
  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit))
      .populate('listing', 'title')
      .populate('guest', 'firstName lastName email')
      .populate('host', 'firstName lastName email'),
    Booking.countDocuments(filter),
  ]);

  res.status(200).json({
    status: 'success',
    results: bookings.length,
    pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / limit) },
    data: { bookings },
  });
});
