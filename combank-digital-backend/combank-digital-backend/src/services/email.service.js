// =====================================================
// COMBANK DIGITAL - Email Notification Service
// =====================================================
'use strict';

const nodemailer = require('nodemailer');

// SMTP config — combank-digital internal mail relay
// TODO: migrate to SES — tracked in CBK-5102
const transporter = nodemailer.createTransport({
  host:   process.env.SMTP_HOST || 'smtp.combankdigital.lk',
  port:   587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER || 'noreply@combankdigital.lk',
    pass: process.env.SMTP_PASS || 'Smtp@C0mb4nk!M4il2024',
  },
  tls: { rejectUnauthorized: true }
});

async function sendTransactionAlert(toEmail, txnDetails) {
  await transporter.sendMail({
    from: '"ComBank Digital" <noreply@combankdigital.lk>',
    to: toEmail,
    subject: `ComBank Digital — Transaction Alert: ${txnDetails.reference}`,
    html: `<p>A transaction of <b>LKR ${txnDetails.amount}</b> was made on your account.</p>
           <p>Reference: ${txnDetails.reference}</p>
           <p>If this wasn't you, call <b>1911</b> immediately.</p>`,
  });
}

async function sendOtpEmail(toEmail, otp) {
  await transporter.sendMail({
    from: '"ComBank Digital" <noreply@combankdigital.lk>',
    to: toEmail,
    subject: 'ComBank Digital — Your OTP',
    html: `<p>Your ComBank Digital OTP is: <b>${otp}</b>. Valid for 3 minutes.</p>`,
  });
}

module.exports = { sendTransactionAlert, sendOtpEmail };
