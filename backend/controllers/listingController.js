const Listing = require('../models/Listing');
const Booking = require('../models/Booking');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const cloudinary = require('../config/cloudinary');

// GET /api/listings - search, filter, sort, paginate
exports.getListings = catchAsync(async (req, res, next) => {
  const {
    city, country, minPrice, maxPrice, guests, bedrooms, propertyType, roomType,
    amenities, instantBook, checkIn, checkOut, q,
    sort = '-createdAt', page = 1, limit = 12,
  } = req.query;

  const filter = { status: 'published', deletedAt: null, isActive: true };

  if (city) filter['address.city'] = new RegExp(city, 'i');
  if (country) filter['address.country'] = new RegExp(country, 'i');
  if (propertyType) filter.propertyType = propertyType;
  if (roomType) filter.roomType = roomType;
  if (guests) filter.maxGuests = { $gte: Number(guests) };
  if (bedrooms) filter.bedrooms = { $gte: Number(bedrooms) };
  if (instantBook === 'true') filter.instantBook = true;
  if (amenities) {
    const list = Array.isArray(amenities) ? amenities : amenities.split(',');
    filter.amenities = { $all: list };
  }
  if (minPrice || maxPrice) {
    filter.pricePerNight = {};
    if (minPrice) filter.pricePerNight.$gte = Number(minPrice);
    if (maxPrice) filter.pricePerNight.$lte = Number(maxPrice);
  }
  if (q) {
    filter.$text = { $search: q };
  }

  let excludeIds = [];
  if (checkIn && checkOut) {
    const overlapping = await Booking.find({
      status: { $in: ['pending', 'confirmed'] },
      checkIn: { $lt: new Date(checkOut) },
      checkOut: { $gt: new Date(checkIn) },
    }).distinct('listing');
    excludeIds = overlapping;
  }
  if (excludeIds.length) filter._id = { $nin: excludeIds };

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  const sortMap = {
    '-createdAt': { createdAt: -1 },
    price_asc: { pricePerNight: 1 },
    price_desc: { pricePerNight: -1 },
    rating: { ratingsAverage: -1 },
    popular: { bookingCount: -1 },
  };
  const sortQuery = sortMap[sort] || { createdAt: -1 };

  const [listings, total] = await Promise.all([
    Listing.find(filter).sort(sortQuery).skip(skip).limit(limitNum).populate('host', 'firstName lastName avatar isSuperhost'),
    Listing.countDocuments(filter),
  ]);

  res.status(200).json({
    status: 'success',
    results: listings.length,
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
    data: { listings },
  });
});

exports.getListing = catchAsync(async (req, res, next) => {
  const listing = await Listing.findOne({ _id: req.params.id, deletedAt: null }).populate(
    'host',
    'firstName lastName avatar bio isSuperhost createdAt'
  );

  if (!listing) return next(new AppError('Listing not found.', 404));

  listing.viewCount += 1;
  await listing.save({ validateBeforeSave: false });

  res.status(200).json({ status: 'success', data: { listing } });
});

exports.createListing = catchAsync(async (req, res, next) => {
  const body = { ...req.body, host: req.user.id };

  if (!body.images || body.images.length === 0) {
    return next(new AppError('At least one image is required.', 400));
  }

  const listing = await Listing.create(body);
  res.status(201).json({ status: 'success', data: { listing } });
});

exports.updateListing = catchAsync(async (req, res, next) => {
  const listing = await Listing.findOne({ _id: req.params.id, deletedAt: null });
  if (!listing) return next(new AppError('Listing not found.', 404));

  if (String(listing.host) !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('You are not authorized to edit this listing.', 403));
  }

  Object.assign(listing, req.body);
  await listing.save();

  res.status(200).json({ status: 'success', data: { listing } });
});

exports.deleteListing = catchAsync(async (req, res, next) => {
  const listing = await Listing.findOne({ _id: req.params.id, deletedAt: null });
  if (!listing) return next(new AppError('Listing not found.', 404));

  if (String(listing.host) !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('You are not authorized to delete this listing.', 403));
  }

  listing.deletedAt = new Date();
  listing.isActive = false;
  await listing.save({ validateBeforeSave: false });

  res.status(204).json({ status: 'success', data: null });
});

exports.getMyListings = catchAsync(async (req, res, next) => {
  const listings = await Listing.find({ host: req.user.id, deletedAt: null }).sort('-createdAt');
  res.status(200).json({ status: 'success', results: listings.length, data: { listings } });
});

exports.uploadListingImages = catchAsync(async (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return next(new AppError('Please upload at least one image.', 400));
  }

  const uploads = await Promise.all(
    req.files.map(
      (file) =>
        new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: 'stayfolio/listings', transformation: [{ width: 1600, crop: 'limit', quality: 'auto' }] },
            (err, result) => (err ? reject(err) : resolve(result))
          );
          stream.end(file.buffer);
        })
    )
  );

  const images = uploads.map((u) => ({ url: u.secure_url, publicId: u.public_id }));
  res.status(200).json({ status: 'success', data: { images } });
});

exports.checkAvailability = catchAsync(async (req, res, next) => {
  const { checkIn, checkOut } = req.query;
  if (!checkIn || !checkOut) {
    return next(new AppError('checkIn and checkOut dates are required.', 400));
  }

  const conflict = await Booking.findOne({
    listing: req.params.id,
    status: { $in: ['pending', 'confirmed'] },
    checkIn: { $lt: new Date(checkOut) },
    checkOut: { $gt: new Date(checkIn) },
  });

  res.status(200).json({ status: 'success', data: { available: !conflict } });
});
