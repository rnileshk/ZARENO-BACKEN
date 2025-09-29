import express from "express";
import {
  createAppointment,
  getAppointments,
  confirmAppointment,
  cancelAppointment,
  rescheduleAppointment,
  completeAppointment,
  deleteAppointment,
} from "../controllers/appointmentController.js";

const router = express.Router();

// User books appointment
router.post("/", createAppointment);

// Admin views all appointments
router.get("/", getAppointments);

// Admin confirms appointment
router.put("/confirm/:id", confirmAppointment);

// Admin cancels appointment
router.put("/cancel/:id", cancelAppointment);

// Admin reschedules appointment
router.put("/reschedule/:id", rescheduleAppointment);

// Admin marks appointment as completed
router.put("/complete/:id", completeAppointment);

// Admin deletes appointment
router.delete("/:id", deleteAppointment);

export default router;
