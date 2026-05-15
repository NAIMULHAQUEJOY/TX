
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL,
    pass: process.env.EMAIL_PASS
  }
});

const sendEmail = async ({ to, subject, text }) => {
  return await transporter.sendMail({
    from: "TenantX <no-reply@tenantx.com>",
    to,
    subject,
    text
  });
};

module.exports = { sendEmail };