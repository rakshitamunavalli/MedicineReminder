const router = require("express").Router();
const { runScheduler } = require("../jobs/doseScheduler");

router.get("/", async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    console.error("CRON_SECRET is not configured");
    return res.status(500).json({ message: "Scheduled job is not configured" });
  }
  if (req.get("authorization") !== `Bearer ${secret}`)
    return res.status(401).json({ message: "Not authorized" });

  try {
    await runScheduler();
    res.json({ message: "Scheduled job completed" });
  } catch (err) {
    console.error("Scheduled job failed:", err.message);
    res.status(500).json({ message: "Scheduled job failed" });
  }
});

module.exports = router;
