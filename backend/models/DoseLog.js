const mongoose = require("mongoose");

const doseLogSchema = new mongoose.Schema(
  {
    medicine: { type: mongoose.Schema.Types.ObjectId, ref: "Medicine", required: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    scheduledAt: { type: Date, required: true },
    status: { type: String, enum: ["pending", "taken", "missed"], default: "pending" },
    snoozeUntil: { type: Date, default: null },
    snoozeCount: { type: Number, default: 0 },
    takenAt: Date,
  },
  { timestamps: true }
);

// same medicine can't get two doses for the same minute (prevents duplicates)
doseLogSchema.index({ medicine: 1, scheduledAt: 1 }, { unique: true });

module.exports = mongoose.model("DoseLog", doseLogSchema);