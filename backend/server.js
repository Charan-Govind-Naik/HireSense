import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import morgan from "morgan";
import mongoose from "mongoose";
import authRoutes from "./src/routes/auth.js";
import jobRoutes from "./src/routes/jobs.js";
import applicationRoutes from "./src/routes/applications.js";
import resumeRoutes from "./src/routes/resumes.js";
import aiRoutes from "./src/routes/ai.js";

dotenv.config();
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));
app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "HireSense API" }));
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/resumes", resumeRoutes);
app.use("/api/ai", aiRoutes);
app.use((err, _req, res, _next) => {
  console.error(err);
  const bad = ["CastError", "ValidationError", "MulterError"].includes(err.name);
  const status = err.status || (bad ? 400 : 500);
  res.status(status).json({ message: err.code === "LIMIT_FILE_SIZE" ? "File is larger than 5 MB." : bad ? "Invalid request." : status < 500 ? err.message : "Server error" });
});
const port = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(port, () => console.log(`HireSense API running on ${port}`)))
  .catch(err => { console.error("MongoDB connection failed:", err.message); process.exit(1); });
