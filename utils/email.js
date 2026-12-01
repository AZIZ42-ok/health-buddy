import nodemailer from "nodemailer";
import process from "node:process";

export const sendVerificationEmail = async (email, token) => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_FROM } = process.env;
  const port = Number(SMTP_PORT);
  if (!SMTP_HOST || !Number.isInteger(port) || port < 1 || port > 65535 ||
      !SMTP_USER || !SMTP_PASS || !EMAIL_FROM) {
    throw new Error("SMTP email settings are incomplete");
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  const verificationUrl = new URL("/verify-email", process.env.APP_URL || "http://localhost:5173");
  verificationUrl.searchParams.set("token", token);

 return await transporter.sendMail({
    from: EMAIL_FROM,
    to: email,
    subject: "Verify your Health Buddy email",
    text: `Verify your email address by opening this link: ${verificationUrl.toString()}`,
    html: `<p>Verify your email address by clicking the link below.</p><p><a href="${verificationUrl.toString()}">Verify email</a></p><p>This link expires in 24 hours.</p>`,
  });
};

export const sendPasswordResetEmail = async (email, token) => {
  const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_USER,
    SMTP_PASS,
    EMAIL_FROM,
    APP_URL,
  } = process.env;

  const port = Number(SMTP_PORT);

  if (
    !SMTP_HOST ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    !SMTP_USER ||
    !SMTP_PASS ||
    !EMAIL_FROM
  ) {
    throw new Error("SMTP email settings are incomplete");
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  const resetUrl = new URL(
    "/reset-password",
    APP_URL || "http://localhost:5173"
  );

  resetUrl.searchParams.set("token", token);

   return await transporter.sendMail({
    from: EMAIL_FROM,
    to: email,
    subject: "Reset your Health Buddy password",
    text: `Reset your password by opening this link: ${resetUrl.toString()}. This link expires in 30 minutes. If you did not request this, ignore this email.`,
    html: `
      <p>We received a request to reset your Health Buddy password.</p>
      <p><a href="${resetUrl.toString()}">Reset your password</a></p>
      <p>This link expires in 30 minutes. If you did not request this, you can ignore this email.</p>
    `,
  });
};