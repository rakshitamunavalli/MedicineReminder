require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./Config/db");
const { startScheduler } = require("./jobs/doseScheduler");

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.use("/api/doses", require("./routes/doseRoutes"));

app.get("/", (req, res) => res.send("API is running"));
app.use("/api/auth", require("./routes/authRoutes"));


const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  startScheduler();
});

app.use("/api/medicines", require("./routes/medicineRoutes"));
app.use("/api/doses", require("./routes/doseRoutes"));
