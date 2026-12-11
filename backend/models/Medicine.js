const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true },
    dosage: { type: String, required: true, trim: true }, // e.g. "500 mg"
    form: {
      type: String,
      enum: ["tablet", "capsule", "syrup", "injection", "drops", "other"],
      default: "tablet",
    },
    // reminder times in 24h format, e.g. ["08:00", "20:00"]
    times: [{ type: String, match: /^([01]\d|2[0-3]):[0-5]\d$/ }],
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    instructions: { type: String, trim: true }, // e.g. "after food"
    stockRemaining: { type: Number, default: 0, min: 0 },
    refillThreshold: { type: Number, default: 5, min: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Medicine", medicineSchema);