import express from "express";
import Feedback from "../models/Feedback.js";

const router = express.Router();

// POST - Submit Feedback
router.post("/", async (req, res) => {
  try {
    const { name, email, service, rating, message } = req.body;

    // Validate required fields
    if (!name || !email || !rating) {
      return res.status(400).json({ message: "Name, Email, and Rating are required." });
    }

    const newFeedback = new Feedback({ name, email, service, rating, message });
    await newFeedback.save();

    res.status(201).json({ message: "Feedback submitted successfully!", feedback: newFeedback });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET - Fetch all feedbacks
router.get("/", async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 }); // latest first
    res.json(feedbacks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
