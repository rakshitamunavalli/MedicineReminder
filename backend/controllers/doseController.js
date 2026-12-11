const DoseLog = require("../models/DoseLog");
const Medicine = require("../models/Medicine");
const { sendDoseTakenEmail } = require("../services/emailService");

exports.getPending = async (req, res) => {
  try {
    const now = new Date();
    const doses = await DoseLog.find({
      patient: req.user._id,
      status: "pending",
      scheduledAt: { $lte: now },
      $or: [{ snoozeUntil: null }, { snoozeUntil: { $lte: now } }], // hide while snoozed
    })
      .populate("medicine", "name dosage instructions")
      .sort({ scheduledAt: 1 });
    res.json(doses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.snoozeDose = async (req, res) => {
  try {
    const minutes = Number(process.env.SNOOZE_MINUTES || 5);
    const dose = await DoseLog.findOneAndUpdate(
      { _id: req.params.id, patient: req.user._id, status: "pending", snoozeCount: { $lt: 2 } },
      { snoozeUntil: new Date(Date.now() + minutes * 60000), $inc: { snoozeCount: 1 } },
      { new: true }
    );
    if (!dose) return res.status(400).json({ message: "Cannot snooze this dose" });
    res.json(dose);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.markTaken = async (req, res) => {
  try {
    const dose = await DoseLog.findOneAndUpdate(
      { _id: req.params.id, patient: req.user._id, status: "pending" },
      { status: "taken", takenAt: new Date() },
      { new: true }
    );
    if (!dose) return res.status(404).json({ message: "Dose not found or already handled" });

    await Medicine.updateOne({ _id: dose.medicine, stockRemaining: { $gt: 0 } }, { $inc: { stockRemaining: -1 } });
    await dose.populate("patient", "name caregiverEmail");
    await dose.populate("medicine", "name dosage");

    let caregiverNotified = false;
    let notificationMessage = "Dose confirmed, but no caregiver email is configured.";
    try {
      caregiverNotified = await sendDoseTakenEmail(dose);
      if (caregiverNotified) notificationMessage = "Dose confirmed; caregiver notified by email.";
    } catch (err) {
      console.error("Dose confirmation email failed:", err.message);
      notificationMessage = "Dose confirmed, but the caregiver email could not be sent. Check backend email settings.";
    }

    res.json({ dose, caregiverNotified, notificationMessage });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};