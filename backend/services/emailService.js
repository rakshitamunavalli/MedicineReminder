const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

exports.sendMissedDoseEmail = async (dose) => {
  const to = dose.patient.caregiverEmail;
  if (!to) return console.log("No caregiver email for", dose.patient.name);

  const time = dose.scheduledAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
  try {
    await transporter.sendMail({
      from: `"Medicine Reminder" <${process.env.EMAIL_USER}>`,
      to,
      subject: `Missed dose alert: ${dose.patient.name}`,
      text:
        `${dose.patient.name} has not confirmed taking ${dose.medicine.name} ` +
        `(${dose.medicine.dosage}) scheduled at ${time}.\nPlease check on them.`,
    });
    console.log("Missed-dose email sent to", to);
  } catch (err) {
    console.error("Email failed:", err.message);
  }
};

exports.sendDoseTakenEmail = async (dose) => {
  const to = dose.patient.caregiverEmail;
  if (!to) return false;

  const time = dose.takenAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
  await transporter.sendMail({
    from: `"Medicine Reminder" <${process.env.EMAIL_USER}>`,
    to,
    subject: `Dose taken: ${dose.patient.name}`,
    text:
      `${dose.patient.name} confirmed taking ${dose.medicine.name} ` +
      `(${dose.medicine.dosage}) at ${time}.`,
  });
  return true;
};