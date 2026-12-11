const router = require("express").Router();
const { register, login, googleLogin, getMe, setCaregiverEmail } = require("../controllers/authController");
const { protect } = require("../middleware/auth");

router.post("/register", register);
router.post("/login", login);
router.post("/google", googleLogin);
router.get("/me", protect, getMe);
router.put("/caregiver-email", protect, setCaregiverEmail);

module.exports = router;