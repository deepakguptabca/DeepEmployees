import { askGemini } from "../lib/gemini.js";
import Attendance from "../models/attendance.model.js";
import User from "../models/user.model.js";

// Gemini returns dates as strings like "today", "yesterday", or "2025-07-20".
// This turns whatever it sends into a normalized, midnight-anchored Date.
const parseDate = (dateStr) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (!dateStr) return today;

  const normalized = String(dateStr).toLowerCase().trim();

  if (normalized === "today") return today;

  if (normalized === "yesterday") {
    const d = new Date(today);
    d.setDate(d.getDate() - 1);
    return d;
  }

  if (normalized === "tomorrow") {
    const d = new Date(today);
    d.setDate(d.getDate() + 1);
    return d;
  }

  const parsed = new Date(dateStr);
  if (isNaN(parsed.getTime())) {
    // fallback if Gemini sends something unparseable
    return today;
  }
  parsed.setHours(0, 0, 0, 0);
  return parsed;
};

export const aiChat = async (req, res) => {
  try {
    const { message } = req.body;

    const reply = await askGemini(message);
    const aiResponse = JSON.parse(reply);
    console.log(aiResponse.intent);

    const date = parseDate(aiResponse.date);

    switch (aiResponse.intent) {
      case "markAttendance": {
        try {
          if (!aiResponse.employee) {
            return res.status(400).json({ message: "employee not specified" });
          }

          const existing = await Attendance.findOne({
            userId: aiResponse.employee,
            date,
          });

          if (existing) {
            return res
              .status(400)
              .json({ message: "attendance already registered" });
          }

          const newAttendance = new Attendance({
            userId: aiResponse.employee,
            date,
            status: aiResponse.status,
            notes: aiResponse.notes,
            markedBy: "AI",
          });

          await newAttendance.save();
          return res.status(201).json({
            message: "attendance marked successfully",
            data: newAttendance,
          });
        } catch (error) {
          console.error(error);
          return res.status(400).json({ message: "internal server error" });
        }
      }

      case "updateAttendance": {
        try {
          if (!aiResponse.employee) {
            return res.status(400).json({ message: "employee not specified" });
          }

          const existing = await Attendance.findOne({
            userId: aiResponse.employee,
            date,
          });

          if (!existing) {
            return res
              .status(400)
              .json({ message: "attendance not registered yet" });
          }

          if (aiResponse.status) existing.status = aiResponse.status;
          if (aiResponse.notes) existing.notes = aiResponse.notes;
          existing.markedBy = "AI";

          await existing.save();
          return res.status(200).json({
            message: "attendance updated successfully",
            data: existing,
          });
        } catch (error) {
          console.error(error);
          return res.status(400).json({ message: "internal server error" });
        }
      }

      case "deleteAttendance": {
        try {
          if (!aiResponse.employee) {
            return res.status(400).json({ message: "employee not specified" });
          }

          const existing = await Attendance.findOne({
            userId: aiResponse.employee,
            date,
          });

          if (!existing) {
            return res.status(400).json({ message: "attendance not found" });
          }

          await existing.deleteOne();
          return res
            .status(200)
            .json({ message: "attendance deleted successfully" });
        } catch (error) {
          console.error(error);
          return res.status(400).json({ message: "internal server error" });
        }
      }

      case "getMonthlyAttendance": {
        try {
          if (!aiResponse.employee) {
            return res.status(400).json({ message: "employee not specified" });
          }

          const startDate = aiResponse.startDate
            ? parseDate(aiResponse.startDate)
            : new Date(date.getFullYear(), date.getMonth(), 1);

          const endDate = aiResponse.endDate
            ? parseDate(aiResponse.endDate)
            : new Date(date.getFullYear(), date.getMonth() + 1, 0);
          endDate.setHours(23, 59, 59, 999);

          const attendance = await Attendance.find({
            userId: aiResponse.employee,
            date: { $gte: startDate, $lte: endDate },
          }).sort({ date: 1 });

          return res.status(200).json({
            success: true,
            attendance,
          });
        } catch (error) {
          console.error(error);
          return res.status(500).json({ message: "internal server error" });
        }
      }

      default:
        return res.status(400).json({
          message: `unrecognized intent: ${aiResponse.intent}`,
        });
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: err.message,
    });
  }
};