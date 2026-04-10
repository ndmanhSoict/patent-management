const nodemailer = require('nodemailer');

let transporter;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host:   process.env.SMTP_HOST || 'smtp.gmail.com',
      port:   parseInt(process.env.SMTP_PORT || '587', 10),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

async function sendPasswordResetEmail(to, resetToken) {
  const link = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
  await getTransporter().sendMail({
    from:    process.env.SMTP_FROM || 'Patent Management <noreply@patent.vn>',
    to,
    subject: '[Patent Management] Đặt lại mật khẩu',
    html: `
      <p>Bạn đã yêu cầu đặt lại mật khẩu.</p>
      <p>Nhấn vào liên kết dưới đây để đặt lại mật khẩu (có hiệu lực trong 1 giờ):</p>
      <p><a href="${link}">${link}</a></p>
      <p>Nếu bạn không yêu cầu, vui lòng bỏ qua email này.</p>
    `,
  });
}

module.exports = { sendPasswordResetEmail };
