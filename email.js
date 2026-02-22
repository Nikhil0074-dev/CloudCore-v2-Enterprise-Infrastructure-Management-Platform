const nodemailer = require("nodemailer");

const createTransporter = () =>
  nodemailer.createTransport({
    host:   process.env.SMTP_HOST,
    port:   Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_PORT === "465",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

const templates = {
  passwordReset: (name, resetUrl) => ({
    subject: "Reset your CloudCore password",
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto">
        <h2>Password Reset Request</h2>
        <p>Hi ${name},</p>
        <p>Click the button below to reset your password. This link expires in 10 minutes.</p>
        <a href="${resetUrl}" style="display:inline-block;background:#0ea5e9;color:#fff;padding:12px 28px;border-radius:6px;text-decoration:none;font-weight:bold;margin:16px 0">
          Reset Password
        </a>
        <p style="color:#64748b;font-size:0.85rem">If you didn't request this, you can safely ignore this email.</p>
      </div>
    `,
  }),

  ticketUpdate: (name, ticketNumber, status) => ({
    subject: `Ticket ${ticketNumber} — Status updated to "${status}"`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto">
        <h2>Support Ticket Update</h2>
        <p>Hi ${name}, your ticket <strong>${ticketNumber}</strong> has been updated to <strong>${status}</strong>.</p>
        <p>Login to your dashboard to view the latest replies.</p>
      </div>
    `,
  }),

  welcomeEmail: (name) => ({
    subject: "Welcome to CloudCore",
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto">
        <h2>Welcome aboard, ${name}! 🚀</h2>
        <p>Your CloudCore account has been created. Log in to access your dashboard.</p>
      </div>
    `,
  }),
};

const sendEmail = async ({ to, templateName, templateData = [] }) => {
  // Skip in test environment
  if (process.env.NODE_ENV === "test") return;

  const transporter = createTransporter();
  const template    = templates[templateName]?.(...templateData);

  if (!template) throw new Error(`Unknown email template: ${templateName}`);

  await transporter.sendMail({
    from: `"CloudCore" <${process.env.FROM_EMAIL || "noreply@cloudcore.io"}>`,
    to,
    subject: template.subject,
    html:    template.html,
  });
};

module.exports = { sendEmail };
