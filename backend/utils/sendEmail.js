const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendEmail = async ({ to, subject, html, text }) => {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    html,
    text: text || html.replace(/<[^>]+>/g, ''),
  });
};

const templates = {
  verifyEmail: (name, url) => `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto;">
      <h2>Welcome to Stayfolio, ${name}!</h2>
      <p>Please verify your email address by clicking the button below.</p>
      <a href="${url}" style="background:#1F2937;color:#fff;padding:12px 24px;text-decoration:none;border-radius:6px;display:inline-block;">Verify Email</a>
      <p>This link expires in 24 hours. If you did not create an account, ignore this email.</p>
    </div>`,
  resetPassword: (name, url) => `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto;">
      <h2>Password Reset Requested</h2>
      <p>Hi ${name}, click the button below to reset your password. This link expires in 1 hour.</p>
      <a href="${url}" style="background:#1F2937;color:#fff;padding:12px 24px;text-decoration:none;border-radius:6px;display:inline-block;">Reset Password</a>
      <p>If you did not request this, you can safely ignore this email.</p>
    </div>`,
  bookingConfirmed: (name, listingTitle, checkIn, checkOut) => `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto;">
      <h2>Booking Confirmed!</h2>
      <p>Hi ${name}, your booking for <strong>${listingTitle}</strong> is confirmed.</p>
      <p>Check-in: ${checkIn} &nbsp;|&nbsp; Check-out: ${checkOut}</p>
    </div>`,
};

module.exports = { sendEmail, templates };
