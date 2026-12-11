const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const { getPending, markTaken, snoozeDose } = require("../controllers/doseController");

router.use(protect, authorize("patient"));
router.get("/pending", getPending);
router.patch("/:id/taken", markTaken);
router.patch("/:id/snooze", snoozeDose);

module.exports = router;
