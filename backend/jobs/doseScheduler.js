const cron = require("node-cron");
const Medicine = require("../models/Medicine");
const DoseLog = require("../models/DoseLog");
const { sendMissedDoseEmail } = require("../services/emailService");

async function createDueDoses() {
  const now = new Date();
  const hhmm = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).format(now);

  const scheduledAt = new Date(now);
  scheduledAt.setSeconds(0, 0);

  const medicines = await Medicine.find({
    active: true,
    times: hhmm,
    startDate: { $lte: now },
    $or: [{ endDate: null }, { endDate: { $gte: new Date(now.getTime() - 86400000) } }],
  });

  if (medicines.length > 0) console.log(`[scheduler] ${hhmm} -> ${medicines.length} medicine(s) due`);

  for (const med of medicines) {
    try {
      await DoseLog.create({ medicine: med._id, patient: med.patient, scheduledAt });
      console.log("Dose created:", med.name, hhmm);
    } catch (err) {
      if (err.code !== 11000) console.error(err.message); // 11000 = duplicate, ignore
    }
  }
}

async function flagMissedDoses() {
  const graceMin = Number(process.env.MISSED_AFTER_MINUTES || 30);
  const cutoff = new Date(Date.now() - graceMin * 60000);

    const overdue = await DoseLog.find({
    status: "pending",
    $or: [
      { snoozeUntil: null, scheduledAt: { $lte: cutoff } },  // never snoozed
      { snoozeUntil: { $lte: cutoff } },                      // snoozed: count from the snooze end
    ],
  });
}

  

exports.runScheduler = async () => {
  await createDueDoses();
  await flagMissedDoses();
};

exports.startScheduler = () => {
  cron.schedule("* * * * *", async () => {
    try {
      await exports.runScheduler();
    } catch (err) {
      console.error("Scheduler error:", err.message);
    }
  });
  console.log("Dose scheduler started");
};