const User = require('../models/User');
const Listing = require('../models/Listing');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const cloudinary = require('../config/cloudinary');

exports.updateMe = catchAsync(async (req, res, next) => {
  const allowed = ['firstName', 'lastName', 'phone', 'bio', 'location', 'theme', 'currency'];
  const updates = {};
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.user.id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ status: 'success', data: { user: user.toSafeObject() } });
});

exports.uploadAvatar = catchAsync(async (req, res, next) => {
  if (!req.file) return next(new AppError('Please upload an image.', 400));

  const user = await User.findById(req.user.id);

  if (user.avatar?.publicId) {
    await cloudinary.uploader.destroy(user.avatar.publicId).catch(() => {});
  }

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'stayfolio/avatars', transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }] },
      (err, res) => (err ? reject(err) : resolve(res))
    );
    stream.end(req.file.buffer);
  });

  user.avatar = { url: result.secure_url, publicId: result.public_id };
  await user.save({ validateBeforeSave: false });

  res.status(200).json({ status: 'success', data: { user: user.toSafeObject() } });
});

exports.deleteMe = catchAsync(async (req, res, next) => {
  await User.findByIdAndUpdate(req.user.id, { deletedAt: new Date(), isActive: false });
  res.status(204).json({ status: 'success', data: null });
});

exports.becomeHost = catchAsync(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { role: 'host', isHost: true },
    { new: true }
  );
  res.status(200).json({ status: 'success', data: { user: user.toSafeObject() } });
});

exports.toggleWishlist = catchAsync(async (req, res, next) => {
  const { listingId } = req.params;
  const listing = await Listing.findOne({ _id: listingId, deletedAt: null });
  if (!listing) return next(new AppError('Listing not found.', 404));

  const user = await User.findById(req.user.id);
  const idx = user.wishlist.findIndex((id) => String(id) === listingId);

  if (idx > -1) {
    user.wishlist.splice(idx, 1);
  } else {
    user.wishlist.push(listingId);
  }
  await user.save({ validateBeforeSave: false });

  res.status(200).json({ status: 'success', data: { wishlist: user.wishlist, added: idx === -1 } });
});

exports.getWishlist = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id).populate({
    path: 'wishlist',
    match: { deletedAt: null },
    populate: { path: 'host', select: 'firstName lastName' },
  });

  res.status(200).json({ status: 'success', results: user.wishlist.length, data: { wishlist: user.wishlist } });
});

exports.getPublicProfile = catchAsync(async (req, res, next) => {
  const user = await User.findOne({ _id: req.params.id, deletedAt: null }).select(
    'firstName lastName avatar bio location isSuperhost isHost createdAt'
  );
  if (!user) return next(new AppError('User not found.', 404));

  const listings = await Listing.find({ host: user._id, status: 'published', deletedAt: null });

  res.status(200).json({ status: 'success', data: { user, listings } });
});
