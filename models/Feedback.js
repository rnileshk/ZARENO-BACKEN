import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    service: { type: String },
    rating: { type: Number, required: true, min: 1, max: 5 },
    message: { type: String },
  },
  { timestamps: true } // adds createdAt and updatedAt
);

const Feedback = mongoose.model("Feedback", feedbackSchema);
export default Feedback;
