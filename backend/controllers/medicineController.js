const Medicine = require("../models/Medicine");

const FIELDS = [
  "name", "dosage", "form", "times", "startDate",
  "endDate", "instructions", "stockRemaining", "refillThreshold",
];

// copy only the allowed fields from the request body
const pick = (body) =>
  Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

exports.createMedicine = async (req, res) => {
  try {
    const data = pick(req.body);
    if (!data.name || !data.dosage || !data.startDate || !Array.isArray(data.times) || data.times.length === 0)
      return res.status(400).json({ message: "name, dosage, times and startDate are required" });

    const medicine = await Medicine.create({
      ...data,
      patient: req.user._id,
      createdBy: req.user._id,
    });
    res.status(201).json(medicine);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getMedicines = async (req, res) => {
  try {
    const medicines = await Medicine.find({ patient: req.user._id, active: true }).sort({ createdAt: -1 });
    res.json(medicines);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndUpdate(
      { _id: req.params.id, patient: req.user._id, active: true },
      pick(req.body),
      { new: true, runValidators: true }
    );
    if (!medicine) return res.status(404).json({ message: "Medicine not found" });
    res.json(medicine);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// soft delete: keeps history for dose logs and reports
exports.deleteMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndUpdate(
      { _id: req.params.id, patient: req.user._id, active: true },
      { active: false },
      { new: true }
    );
    if (!medicine) return res.status(404).json({ message: "Medicine not found" });
    res.json({ message: "Medicine removed" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
