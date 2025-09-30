import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendEmail = async ({ to, subject, text, html }) => {
  try {
    await transporter.sendMail({
      from: `"ZARENO Parlour" <${process.env.ADMIN_EMAIL}>`,
      to,
      subject,
      text,
      html,
    });
    console.log("Email sent to:", to);
  } catch (err) {
    console.error("Error sending email:", err);
  }
};
