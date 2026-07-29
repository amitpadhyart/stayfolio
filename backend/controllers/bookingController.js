const Booking = require('../models/Booking');
const Listing = require('../models/Listing');
const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

const nightsBetween = (checkIn, checkOut) =>
  Math.round((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24));

exports.createBooking = catchAsync(async (req, res, next) => {
  const { listingId, checkIn, checkOut, guests, guestMessage } = req.body;

  const listing = await Listing.findOne({ _id: listingId, deletedAt: null, status: 'published' });
  if (!listing) return next(new AppError('Listing not found or unavailable.', 404));

  if (String(listing.host) === req.user.id) {
    return next(new AppError('You cannot book your own listing.', 400));
  }

  const nights = nightsBetween(checkIn, checkOut);
  if (nights < 1) return next(new AppError('Check-out must be after check-in.', 400));

  const totalGuests = (guests?.adults || 1) + (guests?.children || 0);
  if (totalGuests > listing.maxGuests) {
    return next(new AppError(`This listing accommodates a maximum of ${listing.maxGuests} guests.`, 400));
  }

  const conflict = await Booking.findOne({
    listing: listing._id,
    status: { $in: ['pending', 'confirmed'] },
    checkIn: { $lt: new Date(checkOut) },
    checkOut: { $gt: new Date(checkIn) },
  });
  if (conflict) return next(new AppError('These dates are no longer available.', 400));

  const priceBreakdown = listing.calculateTotalPrice(nights);

  const booking = await Booking.create({
    listing: listing._id,
    guest: req.user.id,
    host: listing.host,
    checkIn,
    checkOut,
    nights,
    guests,
    guestMessage,
    priceBreakdown,
    currency: listing.currency,
    status: listing.instantBook ? 'confirmed' : 'pending',
    confirmedAt: listing.instantBook ? new Date() : undefined,
  });

  listing.bookingCount += 1;
  await listing.save({ validateBeforeSave: false });

  await Notification.create({
    recipient: listing.host,
    type: booking.status === 'confirmed' ? 'booking_confirmed' : 'booking_request',
    title: booking.status === 'confirmed' ? 'New instant booking' : 'New booking request',
    message: `${req.user.firstName} requested to book "${listing.title}"`,
    link: `/host/bookings/${booking._id}`,
    relatedId: booking._id,
  });

  res.status(201).json({ status: 'success', data: { booking } });
});

exports.getMyBookings = catchAsync(async (req, res, next) => {
  const { status } = req.query;
  const filter = { guest: req.user.id };
  if (status) filter.status = status;

  const bookings = await Booking.find(filter)
    .sort('-createdAt')
    .populate('listing', 'title images address pricePerNight')
    .populate('host', 'firstName lastName avatar');

  res.status(200).json({ status: 'success', results: bookings.length, data: { bookings } });
});

exports.getHostBookings = catchAsync(async (req, res, next) => {
  const { status } = req.query;
  const filter = { host: req.user.id };
  if (status) filter.status = status;

  const bookings = await Booking.find(filter)
    .sort('-createdAt')
    .populate('listing', 'title images address')
    .populate('guest', 'firstName lastName avatar');

  res.status(200).json({ status: 'success', results: bookings.length, data: { bookings } });
});

exports.getBooking = catchAsync(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id)
    .populate('listing')
    .populate('guest', 'firstName lastName avatar email phone')
    .populate('host', 'firstName lastName avatar email phone');

  if (!booking) return next(new AppError('Booking not found.', 404));

  const isParty = [String(booking.guest._id), String(booking.host._id)].includes(req.user.id);
  if (!isParty && req.user.role !== 'admin') {
    return next(new AppError('You are not authorized to view this booking.', 403));
  }

  res.status(200).json({ status: 'success', data: { booking } });
});

exports.confirmBooking = catchAsync(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id).populate('listing', 'title');
  if (!booking) return next(new AppError('Booking not found.', 404));
  if (String(booking.host) !== req.user.id) return next(new AppError('Not authorized.', 403));
  if (booking.status !== 'pending') return next(new AppError('Only pending bookings can be confirmed.', 400));

  booking.status = 'confirmed';
  booking.confirmedAt = new Date();
  await booking.save();

  await Notification.create({
    recipient: booking.guest,
    type: 'booking_confirmed',
    title: 'Booking confirmed!',
    message: `Your booking for "${booking.listing.title}" has been confirmed.`,
    link: `/trips/${booking._id}`,
    relatedId: booking._id,
  });

  res.status(200).json({ status: 'success', data: { booking } });
});

exports.rejectBooking = catchAsync(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id).populate('listing', 'title');
  if (!booking) return next(new AppError('Booking not found.', 404));
  if (String(booking.host) !== req.user.id) return next(new AppError('Not authorized.', 403));
  if (booking.status !== 'pending') return next(new AppError('Only pending bookings can be rejected.', 400));

  booking.status = 'rejected';
  booking.cancellationReason = req.body.reason || 'Rejected by host';
  await booking.save();

  await Notification.create({
    recipient: booking.guest,
    type: 'booking_rejected',
    title: 'Booking request declined',
    message: `Your booking request for "${booking.listing.title}" was declined.`,
    link: `/trips`,
    relatedId: booking._id,
  });

  res.status(200).json({ status: 'success', data: { booking } });
});

exports.cancelBooking = catchAsync(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id).populate('listing', 'title');
  if (!booking) return next(new AppError('Booking not found.', 404));

  const isGuest = String(booking.guest) === req.user.id;
  const isHost = String(booking.host) === req.user.id;
  if (!isGuest && !isHost && req.user.role !== 'admin') {
    return next(new AppError('Not authorized.', 403));
  }
  if (!['pending', 'confirmed'].includes(booking.status)) {
    return next(new AppError('This booking cannot be cancelled.', 400));
  }

  booking.status = isGuest ? 'cancelled_by_guest' : 'cancelled_by_host';
  booking.cancellationReason = req.body.reason || '';
  booking.cancelledAt = new Date();
  await booking.save();

  const recipient = isGuest ? booking.host : booking.guest;
  await Notification.create({
    recipient,
    type: 'booking_cancelled',
    title: 'Booking cancelled',
    message: `The booking for "${booking.listing.title}" has been cancelled.`,
    relatedId: booking._id,
  });

  res.status(200).json({ status: 'success', data: { booking } });
});
