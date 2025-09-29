import Appointment from "../models/Appointment.js";
import { sendEmail } from "../utils/mailer.js";

// Create appointment
export const createAppointment = async (req, res) => {
  try {
    const { name, email, phone, service, date, time } = req.body;

    const appointment = new Appointment({
      name,
      email,
      phone,
      service,
      date,
      time,
    });

    await appointment.save();

    // Send mail to user
    await sendEmail({
      to: email,
      subject: "✨ Appointment Received – ZARENO Beauty Salon",
      text: `Hi ${name}, your appointment for ${service} on ${date} at ${time} has been received. Please wait for confirmation.`,
      html: `
    <div style="font-family: Arial, sans-serif; background-color: #fdf9ff; padding: 20px; color: #333;">
      
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #9C27B0; margin: 0;">ZARENO Beauty Salon</h1>
        <p style="color: #777; font-size: 14px;">Luxury • Elegance • Style</p>
      </div>

      <div style="background: #fff; padding: 20px; border-radius: 10px; box-shadow: 0 3px 10px rgba(0,0,0,0.1);">
        <h2 style="color: #9C27B0;">Appointment Request Received</h2>
        <p>Hi <strong>${name}</strong>,</p>
        <p>We’re excited to let you know that we’ve received your appointment request. Here are your booking details:</p>

        <table style="width: 100%; border-collapse: collapse; margin: 15px 0; font-size: 15px;">
          <tr>
            <td style="padding: 10px; border: 1px solid #eee;"><strong>Service</strong></td>
            <td style="padding: 10px; border: 1px solid #eee;">${service}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #eee;"><strong>Date</strong></td>
            <td style="padding: 10px; border: 1px solid #eee;">${date}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #eee;"><strong>Time</strong></td>
            <td style="padding: 10px; border: 1px solid #eee;">${time}</td>
          </tr>
        </table>

        <p style="margin-top: 15px;">✨ Please wait while our team confirms your appointment. You’ll get another email once it’s approved.</p>
      </div>

      <div style="text-align: center; margin-top: 30px; color: #555;">
        <p style="font-size: 14px;">Thank you for choosing <strong>ZARENO Beauty Salon</strong>.</p>
        <p style="font-size: 12px; color: #aaa;">© 2025 ZARENO Beauty Salon. All Rights Reserved.</p>
      </div>
    </div>
  `,
    });

    // ✅ Send mail to Admin
    await sendEmail({
      to: process.env.ADMIN_EMAIL, // admin email from .env
      subject: "📢 New Appointment Booked – ZARENO Beauty Salon",
      text: `New appointment booked by ${name} for ${service} on ${date} at ${time}. Please review and confirm.`,
      html: `
    <div style="font-family: Arial, sans-serif; background-color: #fdf9ff; padding: 20px; color: #333;">
      
      <!-- Header -->
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #9C27B0; margin: 0;">ZARENO Beauty Salon</h1>
        <p style="color: #777; font-size: 14px;">Luxury • Elegance • Style</p>
      </div>

      <!-- Content -->
      <div style="background: #fff; padding: 20px; border-radius: 10px; box-shadow: 0 3px 10px rgba(0,0,0,0.1);">
        <h2 style="color: #9C27B0;">New Appointment Received</h2>
        <p>A new appointment has been booked. Here are the details:</p>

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
            <td style="padding: 10px; border: 1px solid #eee;"><strong>Phone</strong></td>
            <td style="padding: 10px; border: 1px solid #eee;">${phone}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #eee;"><strong>Service</strong></td>
            <td style="padding: 10px; border: 1px solid #eee;">${service}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #eee;"><strong>Date</strong></td>
            <td style="padding: 10px; border: 1px solid #eee;">${date}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #eee;"><strong>Time</strong></td>
            <td style="padding: 10px; border: 1px solid #eee;">${time}</td>
          </tr>
        </table>

        <p style="margin-top: 15px;">Please review and confirm this appointment as soon as possible.</p>
      </div>

      <!-- Footer -->
      <div style="text-align: center; margin-top: 30px; color: #555;">
        <p style="font-size: 14px;">Thank you for managing <strong>ZARENO Beauty Salon</strong>.</p>
        <p style="font-size: 12px; color: #aaa;">© 2025 ZARENO Beauty Salon. All Rights Reserved.</p>
      </div>
    </div>
  `,
    });

    res.status(201).json({
      message: "Appointment booked. User + Admin notified via email.",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get all appointments (admin)
export const getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({ date: 1, time: 1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Confirm appointment (admin)
export const confirmAppointment = async (req, res) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findById(id);
    if (!appointment)
      return res.status(404).json({ message: "Appointment not found" });

    appointment.status = "confirmed";
    await appointment.save();

    // Send confirmation email
    await sendEmail({
      to: appointment.email,
      subject: "✅ Appointment Confirmed – ZARENO Beauty Salon",
      text: `Hi ${appointment.name}, your appointment for ${appointment.service} on ${appointment.date} at ${appointment.time} is confirmed.`,
      html: `
    <div style="font-family: Arial, sans-serif; background-color: #fdf9ff; padding: 20px; color: #333;">

      <!-- Header -->
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #9C27B0; margin: 0;">ZARENO Beauty Salon</h1>
        <p style="color: #777; font-size: 14px;">Luxury • Elegance • Style</p>
      </div>

      <!-- Content -->
      <div style="background: #fff; padding: 20px; border-radius: 10px; box-shadow: 0 3px 10px rgba(0,0,0,0.1);">
        <h2 style="color: #9C27B0;">Appointment Confirmed</h2>
        <p>Hi <strong>${appointment.name}</strong>,</p>
        <p>We are pleased to inform you that your appointment has been <strong>confirmed</strong>. Here are your appointment details:</p>

        <table style="width: 100%; border-collapse: collapse; margin: 15px 0; font-size: 15px;">
          <tr>
            <td style="padding: 10px; border: 1px solid #eee;"><strong>Service</strong></td>
            <td style="padding: 10px; border: 1px solid #eee;">${appointment.service}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #eee;"><strong>Date</strong></td>
            <td style="padding: 10px; border: 1px solid #eee;">${appointment.date}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #eee;"><strong>Time</strong></td>
            <td style="padding: 10px; border: 1px solid #eee;">${appointment.time}</td>
          </tr>
        </table>

        <p style="margin-top: 15px;">✨ We look forward to welcoming you at ZARENO Beauty Salon.</p>
      </div>

      <!-- Footer -->
      <div style="text-align: center; margin-top: 30px; color: #555;">
        <p style="font-size: 14px;">Thank you for choosing <strong>ZARENO Beauty Salon</strong>.</p>
        <p style="font-size: 12px; color: #aaa;">© 2025 ZARENO Beauty Salon. All Rights Reserved.</p>
      </div>

    </div>
  `,
    });

    res.json({ message: "Appointment confirmed and email sent" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Cancel appointment (admin)
export const cancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findById(id);
    if (!appointment)
      return res.status(404).json({ message: "Appointment not found" });

    appointment.status = "cancelled";
    await appointment.save();

    await sendEmail({
      to: appointment.email,
      subject: "❌ Appointment Cancelled – ZARENO Beauty Salon",
      text: `Hi ${appointment.name}, your appointment for ${appointment.service} on ${appointment.date} at ${appointment.time} has been cancelled.`,
      html: `
    <div style="font-family: Arial, sans-serif; background-color: #fdf9ff; padding: 20px; color: #333;">

      <!-- Header -->
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #9C27B0; margin: 0;">ZARENO Beauty Salon</h1>
        <p style="color: #777; font-size: 14px;">Luxury • Elegance • Style</p>
      </div>

      <!-- Content -->
      <div style="background: #fff; padding: 20px; border-radius: 10px; box-shadow: 0 3px 10px rgba(0,0,0,0.1);">
        <h2 style="color: #9C27B0;">Appointment Cancelled</h2>
        <p>Hi <strong>${appointment.name}</strong>,</p>
        <p>We regret to inform you that your appointment has been <strong>cancelled</strong>. Here are your appointment details:</p>

        <table style="width: 100%; border-collapse: collapse; margin: 15px 0; font-size: 15px;">
          <tr>
            <td style="padding: 10px; border: 1px solid #eee;"><strong>Service</strong></td>
            <td style="padding: 10px; border: 1px solid #eee;">${appointment.service}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #eee;"><strong>Date</strong></td>
            <td style="padding: 10px; border: 1px solid #eee;">${appointment.date}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #eee;"><strong>Time</strong></td>
            <td style="padding: 10px; border: 1px solid #eee;">${appointment.time}</td>
          </tr>
        </table>

        <p style="margin-top: 15px;">We apologize for any inconvenience caused. Please contact us if you wish to reschedule.</p>
      </div>

      <!-- Footer -->
      <div style="text-align: center; margin-top: 30px; color: #555;">
        <p style="font-size: 14px;">Thank you for choosing <strong>ZARENO Beauty Salon</strong>.</p>
        <p style="font-size: 12px; color: #aaa;">© 2025 ZARENO Beauty Salon. All Rights Reserved.</p>
      </div>

    </div>
  `,
    });

    res.json({ message: "Appointment cancelled and email sent" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Reschedule appointment (admin)
export const rescheduleAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { newDate, newTime } = req.body;
    const appointment = await Appointment.findById(id);

    if (!appointment)
      return res.status(404).json({ message: "Appointment not found" });

    appointment.date = newDate;
    appointment.time = newTime;
    appointment.status = "rescheduled";
    await appointment.save();

    await sendEmail({
      to: appointment.email,
      subject: "🔄 Appointment Rescheduled – ZARENO Beauty Salon",
      text: `Hi ${appointment.name}, your appointment has been rescheduled to ${newDate} at ${newTime}.`,
      html: `
    <div style="font-family: Arial, sans-serif; background-color: #fdf9ff; padding: 20px; color: #333;">

      <!-- Header -->
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #9C27B0; margin: 0;">ZARENO Beauty Salon</h1>
        <p style="color: #777; font-size: 14px;">Luxury • Elegance • Style</p>
      </div>

      <!-- Content -->
      <div style="background: #fff; padding: 20px; border-radius: 10px; box-shadow: 0 3px 10px rgba(0,0,0,0.1);">
        <h2 style="color: #9C27B0;">Appointment Rescheduled</h2>
        <p>Hi <strong>${appointment.name}</strong>,</p>
        <p>Your appointment has been <strong>rescheduled</strong>. Here are the updated details:</p>

        <table style="width: 100%; border-collapse: collapse; margin: 15px 0; font-size: 15px;">
          <tr>
            <td style="padding: 10px; border: 1px solid #eee;"><strong>Service</strong></td>
            <td style="padding: 10px; border: 1px solid #eee;">${appointment.service}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #eee;"><strong>New Date</strong></td>
            <td style="padding: 10px; border: 1px solid #eee;">${newDate}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #eee;"><strong>New Time</strong></td>
            <td style="padding: 10px; border: 1px solid #eee;">${newTime}</td>
          </tr>
        </table>

        <p style="margin-top: 15px;">✨ Please note the updated schedule. We look forward to seeing you!</p>
      </div>

      <!-- Footer -->
      <div style="text-align: center; margin-top: 30px; color: #555;">
        <p style="font-size: 14px;">Thank you for choosing <strong>ZARENO Beauty Salon</strong>.</p>
        <p style="font-size: 12px; color: #aaa;">© 2025 ZARENO Beauty Salon. All Rights Reserved.</p>
      </div>

    </div>
  `,
    });
    res.json({ message: "Appointment rescheduled" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ✅ Mark as Completed
export const completeAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const appointment = await Appointment.findById(id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    appointment.status = "completed";
    await appointment.save();

    // ✅ Email sending
    await sendEmail({
      to: appointment.email,
      subject: "✅ Appointment Completed – ZARENO Beauty Salon",
      text: `Hi ${appointment.name}, thank you for visiting us for ${appointment.service}. Your appointment on ${appointment.date} at ${appointment.time} has been successfully completed. Please share your feedback here: ${process.env.FEEDBACK_LINK}`,
      html: `Hi ${appointment.name}, thank you for visiting us for ${appointment.service}.
Your appointment on ${appointment.date} at ${appointment.time} has been successfuly completed.
Please share your feedback here: ${process.env.FEEDBACK_LINK}`, // set FEEDBACK_LINK in your .env
      html: `
    <div style="font-family: Arial, sans-serif; background-color: #fdf9ff; padding: 20px; color: #333;">

      <!-- Header -->
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #9C27B0; margin: 0;">ZARENO Beauty Salon</h1>
        <p style="color: #777; font-size: 14px;">Luxury • Elegance • Style</p>
      </div>

      <!-- Content -->
      <div style="background: #fff; padding: 20px; border-radius: 10px; box-shadow: 0 3px 10px rgba(0,0,0,0.1);">
        <h2 style="color: #9C27B0;">Appointment Completed</h2>
        <p>Hi <strong>${appointment.name}</strong>,</p>
        <p>Thank you for visiting us for <strong>${appointment.service}</strong>.</p>
        <p>Your appointment on <strong>${appointment.date}</strong> at <strong>${appointment.time}</strong> has been marked as <strong>completed</strong>.</p>

        <p style="margin-top: 15px;">We’d love to hear your feedback! Please take a moment to fill out our feedback form:</p>
        <p style="text-align: center; margin: 20px 0;">
          <a href="${process.env.FEEDBACK_LINK}" target="_blank" style="background-color: #9C27B0; color: #fff; padding: 12px 20px; border-radius: 5px; text-decoration: none; font-weight: bold;">
            Give Feedback
          </a>
        </p>
      </div>

      <!-- Footer -->
      <div style="text-align: center; margin-top: 30px; color: #555;">
        <p style="font-size: 14px;">Thank you for choosing <strong>ZARENO Beauty Salon</strong>.</p>
        <p style="font-size: 12px; color: #aaa;">© 2025 ZARENO Beauty Salon. All Rights Reserved.</p>
      </div>

    </div>
  `,
    });

    try {
      await sendEmail({
        to: appointment.email,
        subject: "Appointment Completed ✅",
        text: emailText,
      });
      console.log("✅ Completion email sent to:", appointment.email);
      return res.json({
        message: "Appointment marked as completed and email sent",
      });
    } catch (err) {
      console.error("❌ Failed to send completion email:", err.message);
      return res.status(200).json({
        message: "Appointment completed but email not sent",
        error: err.message,
      });
    }
  } catch (err) {
    console.error("❌ Server error:", err.message);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Delete appointment (admin)
export const deleteAppointment = async (req, res) => {
  try {
    const { id } = req.params;

    await Appointment.findByIdAndDelete(id);

    res.json({ message: "Appointment deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
