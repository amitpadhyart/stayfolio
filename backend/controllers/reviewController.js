const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

exports.createReview = catchAsync(async (req, res, next) => {
  const { bookingId, ratings, comment } = req.body;

  const booking = await Booking.findById(bookingId).populate('listing', 'title');
  if (!booking) return next(new AppError('Booking not found.', 404));
  if (String(booking.guest) !== req.user.id) return next(new AppError('Not authorized.', 403));
  if (booking.status !== 'completed' && new Date(booking.checkOut) > new Date()) {
    return next(new AppError('You can only review a stay after check-out.', 400));
  }
  if (booking.reviewed) return next(new AppError('You have already reviewed this stay.', 400));

  const review = await Review.create({
    listing: booking.listing._id,
    booking: booking._id,
    author: req.user.id,
    ratings,
    comment,
  });

  booking.reviewed = true;
  booking.status = 'completed';
  await booking.save();

  await Notification.create({
    recipient: booking.host,
    type: 'new_review',
    title: 'New review received',
    message: `${req.user.firstName} left a review for "${booking.listing.title}"`,
    link: `/host/listings/${booking.listing._id}`,
    relatedId: review._id,
  });

  res.status(201).json({ status: 'success', data: { review } });
});

exports.getListingReviews = catchAsync(async (req, res, next) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;

  const filter = { listing: req.params.listingId, isHidden: false, deletedAt: null };
  const [reviews, total] = await Promise.all([
    Review.find(filter).sort('-createdAt').skip(skip).limit(Number(limit)).populate('author', 'firstName avatar'),
    Review.countDocuments(filter),
  ]);

  res.status(200).json({
    status: 'success',
    results: reviews.length,
    pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / limit) },
    data: { reviews },
  });
});

exports.hostReply = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.id).populate('listing', 'host');
  if (!review) return next(new AppError('Review not found.', 404));
  if (String(review.listing.host) !== req.user.id) return next(new AppError('Not authorized.', 403));

  review.hostReply = req.body.reply;
  review.hostRepliedAt = new Date();
  await review.save();

  res.status(200).json({ status: 'success', data: { review } });
});

exports.flagReview = catchAsync(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) return next(new AppError('Review not found.', 404));

  review.isFlagged = true;
  review.flagReason = req.body.reason || '';
  await review.save();

  res.status(200).json({ status: 'success', message: 'Review flagged for moderation.' });
});
