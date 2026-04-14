require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

exports.sendMail = async (to, subject, html) => {
  await transporter.sendMail({
    from: `"MyDetectionApp" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html,            // on envoie le HTML ici
    // vous pouvez aussi fournir text: html.replace(/<[^>]+>/g, '') pour le fallback
  });
};
