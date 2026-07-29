const Message = require('../models/Message');
const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

const buildConversationId = (a, b) => [String(a), String(b)].sort().join('_');

exports.sendMessage = catchAsync(async (req, res, next) => {
  const { recipientId, content, listingId } = req.body;
  if (!recipientId || !content) return next(new AppError('Recipient and content are required.', 400));
  if (recipientId === req.user.id) return next(new AppError('You cannot message yourself.', 400));

  const conversationId = buildConversationId(req.user.id, recipientId);

  const message = await Message.create({
    conversationId,
    sender: req.user.id,
    recipient: recipientId,
    listing: listingId || undefined,
    content,
  });

  await Notification.create({
    recipient: recipientId,
    type: 'new_message',
    title: `New message from ${req.user.firstName}`,
    message: content.slice(0, 100),
    link: `/messages/${conversationId}`,
    relatedId: message._id,
  });

  res.status(201).json({ status: 'success', data: { message } });
});

exports.getConversations = catchAsync(async (req, res, next) => {
  const messages = await Message.aggregate([
    { $match: { $or: [{ sender: req.user._id }, { recipient: req.user._id }] } },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: '$conversationId',
        lastMessage: { $first: '$$ROOT' },
        unreadCount: {
          $sum: {
            $cond: [{ $and: [{ $eq: ['$recipient', req.user._id] }, { $eq: ['$isRead', false] }] }, 1, 0],
          },
        },
      },
    },
    { $sort: { 'lastMessage.createdAt': -1 } },
  ]);

  res.status(200).json({ status: 'success', results: messages.length, data: { conversations: messages } });
});

exports.getConversationMessages = catchAsync(async (req, res, next) => {
  const { conversationId } = req.params;

  if (!conversationId.includes(req.user.id)) {
    return next(new AppError('Not authorized to view this conversation.', 403));
  }

  const messages = await Message.find({ conversationId })
    .sort('createdAt')
    .populate('sender', 'firstName lastName avatar')
    .populate('recipient', 'firstName lastName avatar');

  await Message.updateMany({ conversationId, recipient: req.user.id, isRead: false }, { isRead: true });

  res.status(200).json({ status: 'success', results: messages.length, data: { messages } });
});
