import { Router } from "express";
import multer from "multer";
import Application from "../models/Application.js";
import { protect, allow } from "../middleware/auth.js";
import { extractResumeText } from "../utils/resumeText.js";
const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
router.post("/upload", protect, allow("candidate"), upload.single("resume"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Choose a PDF or DOCX file." });
    const text = await extractResumeText(req.file);
    if (!text.trim()) return res.status(400).json({ message: "No readable text found. Try a text-based PDF or DOCX." });
    const jobId = req.body.jobId;
    if (jobId) {
      const app = await Application.findOne({ job: jobId, candidate: req.user._id });
      if (!app) return res.status(404).json({ message: "Apply to the job before attaching a job-specific resume." });
      app.resumeText = text; app.resumeFileName = req.file.originalname; await app.save();
    } else {
      const found = text.match(/\b(JavaScript|React|Node\.?js|Python|Java|SQL|MongoDB|AWS|Docker|HTML|CSS|Express)\b/gi) || [];
      req.user.resumeText = text;
      req.user.resumeFileName = req.file.originalname;
      req.user.headline = req.user.headline || "Resume uploaded";
      req.user.skills = [...new Set([...(req.user.skills || []), ...found])];
      await req.user.save();
      // Refresh applications not yet reviewed, and any that never received a resume.
      await Application.updateMany(
        { candidate: req.user._id, $or: [{ status: "Submitted" }, { resumeText: "" }] },
        { $set: { resumeText: text, resumeFileName: req.file.originalname }, $unset: { aiAnalysis: 1 } });
    }
    res.json({ message: "Resume processed successfully.", fileName: req.file.originalname, extractedCharacters: text.length, preview: text.slice(0, 500) });
  } catch (e) { next(e); }
});
export default router;
