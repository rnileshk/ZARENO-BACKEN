import express from "express";
import dotenv from "dotenv";
import { sendEmail } from "../utils/sendEmail.js";
import Message from "../models/message.js";

dotenv.config();

const router = express.Router();

router.post("/", async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !message) {
    return res
      .status(400)
      .json({ error: "Please fill in all required fields." });
  }

  try {
    const newMessage = new Message({ name, email, subject, message });
    await newMessage.save();

    // Admin email
    const adminMailOptions = {
      to: process.env.ADMIN_EMAIL,
      subject: subject || "New Contact Form Message – ZARENO Beauty Salon",
      text: `
You have received a new message from your website contact form:

Name: ${name}
Email: ${email}
Subject: ${subject || "N/A"}
Message: ${message}
      `,
      html: `
<div style="font-family: Arial, sans-serif; background-color: #fdf9ff; padding: 20px; color: #333;">
  <div style="text-align: center; margin-bottom: 20px;">
    <h1 style="color: #9C27B0; margin: 0;">ZARENO Beauty Salon</h1>
    <p style="color: #777; font-size: 14px;">Luxury • Elegance • Style</p>
  </div>
  <div style="background: #fff; padding: 20px; border-radius: 10px; box-shadow: 0 3px 10px rgba(0,0,0,0.1);">
    <h2 style="color: #9C27B0;">New Contact Form Message</h2>
    <p>You have received a new message from your website contact form. Here are the details:</p>
    <table style="width: 100%; border-collapse: collapse; margin: 15px 0; font-size: 15px;">
      <tr>
        <td style="padding: 10px; border: 1px solid #eee;"><strong>Name</strong></td>
        <td style="padding: 10px; border: 1px solid #eee;">${name}</td>
      </tr>
      <tr>
        <td style="padding: 10px; border: 1px solid #eee;"><strong>Email</strong></td>
        <td style="padding: 10px; border: 1px solid #eee;">${email}</td>
      </tr>
      <tr>
        <td style="padding: 10px; border: 1px solid #eee;"><strong>Subject</strong></td>
        <td style="padding: 10px; border: 1px solid #eee;">${
          subject || "N/A"
        }</td>
      </tr>
      <tr>
        <td style="padding: 10px; border: 1px solid #eee;"><strong>Message</strong></td>
        <td style="padding: 10px; border: 1px solid #eee;">${message}</td>
      </tr>
    </table>
  </div>
  <div style="text-align: center; margin-top: 30px; color: #555;">
    <p style="font-size: 14px;">Thank you for visiting <strong>ZARENO Beauty Salon</strong>.</p>
    <p style="font-size: 12px; color: #aaa;">© 2025 ZARENO Beauty Salon. All Rights Reserved.</p>
  </div>
</div>
      `,
    };

    // User email
    const userMailOptions = {
      to: email,
      subject: "We received your message – ZARENO Beauty Salon",
      text: `
Hi ${name},

Thank you for contacting us. We have received your message and will get back to you shortly.

Your Message:
${message}

Best regards,
ZARENO Beauty Salon
      `,
      html: `
<div style="font-family: Arial, sans-serif; background-color: #fdf9ff; padding: 20px; color: #333;">
  <div style="text-align: center; margin-bottom: 20px;">
    <h1 style="color: #9C27B0; margin: 0;">ZARENO Beauty Salon</h1>
    <p style="color: #777; font-size: 14px;">Luxury • Elegance • Style</p>
  </div>
  <div style="background: #fff; padding: 20px; border-radius: 10px; box-shadow: 0 3px 10px rgba(0,0,0,0.1);">
    <h2 style="color: #9C27B0;">Hi ${name},</h2>
    <p>Thank you for contacting <strong>ZARENO Beauty Salon</strong>. We have received your message and will get back to you shortly.</p>
    <div style="margin-top: 15px; padding: 15px; background: #f9f0ff; border-radius: 8px; border: 1px solid #eee;">
      <strong>Your Message:</strong>
      <p>${message}</p>
    </div>
    <p style="margin-top: 15px;">✨ We look forward to assisting you soon!</p>
  </div>
  <div style="text-align: center; margin-top: 30px; color: #555;">
    <p style="font-size: 14px;">Best regards,</p>
    <p style="font-size: 14px;"><strong>ZARENO Beauty Salon</strong></p>
    <p style="font-size: 12px; color: #aaa;">© 2025 ZARENO Beauty Salon. All Rights Reserved.</p>
  </div>
</div>
      `,
    };

    // Send emails using your sendEmail function
    await sendEmail(adminMailOptions);
    await sendEmail(userMailOptions);

    res.status(200).json({ message: "Message sent successfully!" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ error: "Failed to send message. Please try again later." });
  }
});

// GET: Fetch all messages
router.get("/", async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 }); // newest first
    res.status(200).json(messages);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch messages." });
  }
});

// GET /contact/unread/count
router.get("/unread/count", async (req, res) => {
  try {
    const count = await Message.countDocuments({ read: false });
    res.json({ unreadCount: count });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/// ✅ Mark as Read
router.put("/:id/read", async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) return res.status(404).json({ message: "Message not found" });

    message.read = true; // mark as read
    await message.save();

    res.json({ success: true, message: "Message marked as read" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Delete Message
router.delete("/:id", async (req, res) => {
  try {
    const message = await Message.findByIdAndDelete(req.params.id);
    if (!message) return res.status(404).json({ message: "Message not found" });

    res.json({ success: true, message: "Message deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
