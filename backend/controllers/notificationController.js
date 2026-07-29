const Notification = require('../models/Notification');
const catchAsync = require('../utils/catchAsync');

exports.getMyNotifications = catchAsync(async (req, res, next) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (page - 1) * limit;

  const [notifications, unreadCount, total] = await Promise.all([
    Notification.find({ recipient: req.user.id }).sort('-createdAt').skip(skip).limit(Number(limit)),
    Notification.countDocuments({ recipient: req.user.id, isRead: false }),
    Notification.countDocuments({ recipient: req.user.id }),
  ]);

  res.status(200).json({
    status: 'success',
    results: notifications.length,
    unreadCount,
    pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / limit) },
    data: { notifications },
  });
});

exports.markAsRead = catchAsync(async (req, res, next) => {
  await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user.id },
    { isRead: true }
  );
  res.status(200).json({ status: 'success' });
});

exports.markAllAsRead = catchAsync(async (req, res, next) => {
  await Notification.updateMany({ recipient: req.user.id, isRead: false }, { isRead: true });
  res.status(200).json({ status: 'success' });
});
