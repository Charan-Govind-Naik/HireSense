import { Router } from "express";
import Application from "../models/Application.js";
import Job from "../models/Job.js";
import { protect, allow } from "../middleware/auth.js";
const router = Router();
router.post("/", protect, allow("candidate"), async (req, res, next) => {
  try {
    const { jobId, coverLetter } = req.body;
    const job = await Job.findOne({ _id: jobId, isActive: true });
    if (!job) return res.status(404).json({ message: "This job is no longer available." });
    const app = await Application.create({
      job: jobId, candidate: req.user._id, coverLetter: coverLetter || "",
      resumeText: req.user.resumeText || "", resumeFileName: req.user.resumeFileName || ""
    });
    res.status(201).json(app);
  } catch (e) { if (e.code === 11000) return res.status(409).json({ message: "You have already applied for this job." }); next(e); }
});
router.get("/mine", protect, allow("candidate"), async (req, res, next) => {
  try { res.json(await Application.find({ candidate: req.user._id }).populate("job").sort({ createdAt: -1 })); } catch (e) { next(e); }
});
router.get("/recruiter", protect, allow("recruiter"), async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiter: req.user._id }).select("_id");
    res.json(await Application.find({ job: { $in: jobs } }).populate("job").populate("candidate", "name email headline skills").sort({ createdAt: -1 }));
  } catch (e) { next(e); }
});
router.patch("/:id/status", protect, allow("recruiter"), async (req, res, next) => {
  try {
    const app = await Application.findById(req.params.id).populate("job");
    if (!app || String(app.job.recruiter) !== String(req.user._id)) return res.status(404).json({ message: "Application not found." });
    const allowed = ["Submitted", "Reviewing", "Shortlisted", "Rejected"];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid status." });
    app.status = req.body.status; await app.save(); res.json(app);
  } catch (e) { next(e); }
});
export default router;
