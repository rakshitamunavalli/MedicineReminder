const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/user");
const { getFirebaseAuth } = require("../config/firebaseAdmin");

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const userData = (u) => ({
  id: u._id, name: u.name, email: u.email, role: u.role, caregiverEmail: u.caregiverEmail,
});

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, caregiverEmail } = req.body;
    if (!name || !email || !password || !role)
      return res.status(400).json({ message: "All fields are required" });
    if (role === "patient" && !caregiverEmail)
      return res.status(400).json({ message: "Caregiver email is required for patient accounts" });

    if (await User.findOne({ email }))
      return res.status(409).json({ message: "Email already registered" });

    const user = await User.create({ name, email, password, role, caregiverEmail });
    res.status(201).json({ token: signToken(user._id), user: userData(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: "Invalid email or password" });

    res.json({ token: signToken(user._id), user: userData(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.googleLogin = async (req, res) => {
  const { idToken } = req.body;
  if (!idToken) return res.status(400).json({ message: "Firebase ID token is required" });
  if (!process.env.FIREBASE_PROJECT_ID)
    return res.status(500).json({ message: "Firebase server authentication is not configured" });

  let firebaseUser;
  try {
    firebaseUser = await getFirebaseAuth().verifyIdToken(idToken);
  } catch (err) {
    const invalidTokenCodes = [
      "auth/argument-error",
      "auth/id-token-expired",
      "auth/id-token-revoked",
      "auth/invalid-audience",
      "auth/invalid-id-token",
      "auth/invalid-issuer",
    ];
    if (invalidTokenCodes.includes(err.code))
      return res.status(401).json({ message: "Invalid or expired Google sign-in token" });

    console.error("Firebase ID token verification failed:", err);
    return res.status(500).json({ message: "Google sign-in verification failed" });
  }

  if (!firebaseUser.email || firebaseUser.email_verified !== true)
    return res.status(403).json({ message: "A verified Google email is required" });
  if (firebaseUser.firebase?.sign_in_provider !== "google.com")
    return res.status(401).json({ message: "Sign in with Google to continue" });

  try {
    const email = firebaseUser.email.toLowerCase();
    let user = await User.findOne({ email });

    if (!user) {
      try {
        user = await User.create({
          name: firebaseUser.name || email.split("@")[0],
          email,
          password: crypto.randomBytes(32).toString("hex"),
          role: "patient",
        });
      } catch (err) {
        if (err.code !== 11000) throw err;
        user = await User.findOne({ email });
        if (!user) throw err;
      }
    }

    res.json({ token: signToken(user._id), user: userData(user) });
  } catch (err) {
    console.error("Google sign-in account lookup failed:", err);
    res.status(500).json({ message: "Could not complete Google sign-in" });
  }
};

exports.getMe = (req, res) => {
  res.json({ user: userData(req.user) });
};

exports.setCaregiverEmail = async (req, res) => {
  try {
    req.user.caregiverEmail = req.body.caregiverEmail;
    await req.user.save();
    res.json({ user: userData(req.user) });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
