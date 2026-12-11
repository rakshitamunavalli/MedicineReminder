require("dotenv").config();
const nodemailer = require("nodemailer");

const { EMAIL_USER, EMAIL_PASS } = process.env;
const recipient = process.argv[2];

if (!EMAIL_USER || !EMAIL_PASS) {
  console.error("Email failed: set EMAIL_USER and EMAIL_PASS in backend/.env.");
  process.exit(1);
}

if (!recipient) {
  console.error("Usage: node testemail.js <recipient-email>");
  process.exit(1);
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: EMAIL_USER, pass: EMAIL_PASS },
});

transporter
  .sendMail({
    from: EMAIL_USER,
    to: recipient,
    subject: "Test from Medicine Reminder",
    text: "If you can read this, email sending works.",
  })
  .then(() => console.log("Email sent ✅"))
  .catch((error) => {
    console.error("Email failed:", error.message);
    if (error.responseCode === 535 || error.code === "EAUTH") {
      console.error(
        "For Gmail, use an App Password (not your regular account password). " +
          "Enable 2-Step Verification, create a new App Password for this account, " +
          "then set EMAIL_USER to that same Gmail address and EMAIL_PASS to the " +
          "16-character App Password without spaces. Restart the backend and try again.",
      );
    }
    process.exitCode = 1;
  });