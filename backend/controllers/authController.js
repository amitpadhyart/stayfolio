const crypto = require('crypto');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { sendAuthResponse, verifyRefreshToken, signAccessToken, cookieOptions } = require('../utils/jwt');
const { sendEmail, templates } = require('../utils/sendEmail');

exports.register = catchAsync(async (req, res, next) => {
  const { firstName, lastName, email, password, role } = req.body;

  if (!firstName || !lastName || !email || !password) {
    return next(new AppError('Please provide first name, last name, email and password.', 400));
  }
  if (password.length < 8) {
    return next(new AppError('Password must be at least 8 characters long.', 400));
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return next(new AppError('An account with this email already exists.', 400));
  }

  const user = await User.create({
    firstName,
    lastName,
    email,
    password,
    role: role === 'host' ? 'host' : 'guest',
    isHost: role === 'host',
  });

  const verifyToken = user.createEmailVerificationToken();
  await user.save({ validateBeforeSave: false });

  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${verifyToken}`;
  try {
    await sendEmail({
      to: user.email,
      subject: 'Verify your Stayfolio email',
      html: templates.verifyEmail(user.firstName, verifyUrl),
    });
  } catch (err) {
    console.error('Failed to send verification email:', err.message);
  }

  await sendAuthResponse(user, 201, req, res);
});

exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return next(new AppError('Please provide email and password.', 400));
  }

  const user = await User.findOne({ email: email.toLowerCase(), deletedAt: null }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Incorrect email or password.', 401));
  }

  if (user.isBanned || !user.isActive) {
    return next(new AppError('Your account has been suspended. Contact support.', 403));
  }

  await sendAuthResponse(user, 200, req, res);
});

exports.logout = catchAsync(async (req, res, next) => {
  if (req.user) {
    req.user.refreshToken = undefined;
    await req.user.save({ validateBeforeSave: false });
  }
  res.clearCookie('refreshToken', cookieOptions());
  res.status(200).json({ status: 'success', message: 'Logged out successfully.' });
});

exports.refresh = catchAsync(async (req, res, next) => {
  const token = req.cookies?.refreshToken;
  if (!token) return next(new AppError('No refresh token provided. Please log in.', 401));

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch (err) {
    return next(new AppError('Invalid or expired refresh token. Please log in again.', 401));
  }

  const user = await User.findOne({ _id: decoded.id, refreshToken: token, deletedAt: null }).select('+refreshToken');
  if (!user) {
    return next(new AppError('Invalid refresh token. Please log in again.', 401));
  }

  const accessToken = signAccessToken(user._id);
  res.status(200).json({ status: 'success', accessToken, data: { user: user.toSafeObject() } });
});

exports.verifyEmail = catchAsync(async (req, res, next) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpires: { $gt: Date.now() },
  });

  if (!user) {
    return next(new AppError('Verification link is invalid or has expired.', 400));
  }

  user.isVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({ status: 'success', message: 'Email verified successfully.' });
});

exports.resendVerification = catchAsync(async (req, res, next) => {
  const user = req.user;
  if (user.isVerified) {
    return next(new AppError('Your email is already verified.', 400));
  }
  const verifyToken = user.createEmailVerificationToken();
  await user.save({ validateBeforeSave: false });

  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${verifyToken}`;
  await sendEmail({
    to: user.email,
    subject: 'Verify your Stayfolio email',
    html: templates.verifyEmail(user.firstName, verifyUrl),
  });

  res.status(200).json({ status: 'success', message: 'Verification email sent.' });
});

exports.forgotPassword = catchAsync(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email?.toLowerCase(), deletedAt: null });
  if (!user) {
    // Do not reveal whether the email exists
    return res.status(200).json({
      status: 'success',
      message: 'If that email exists, a password reset link has been sent.',
    });
  }

  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
  try {
    await sendEmail({
      to: user.email,
      subject: 'Your password reset link (valid for 1 hour)',
      html: templates.resetPassword(user.firstName, resetUrl),
    });
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });
    return next(new AppError('Failed to send reset email. Please try again later.', 500));
  }

  res.status(200).json({ status: 'success', message: 'If that email exists, a password reset link has been sent.' });
});

exports.resetPassword = catchAsync(async (req, res, next) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) {
    return next(new AppError('Reset link is invalid or has expired.', 400));
  }
  if (!req.body.password || req.body.password.length < 8) {
    return next(new AppError('Password must be at least 8 characters long.', 400));
  }

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  await sendAuthResponse(user, 200, req, res);
});

exports.updatePassword = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id).select('+password');
  const { currentPassword, newPassword } = req.body;

  if (!(await user.comparePassword(currentPassword))) {
    return next(new AppError('Current password is incorrect.', 401));
  }
  if (!newPassword || newPassword.length < 8) {
    return next(new AppError('New password must be at least 8 characters long.', 400));
  }

  user.password = newPassword;
  await user.save();

  await sendAuthResponse(user, 200, req, res);
});

exports.getMe = catchAsync(async (req, res, next) => {
  res.status(200).json({ status: 'success', data: { user: req.user.toSafeObject() } });
});
