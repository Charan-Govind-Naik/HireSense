import { Router } from "express";
import Job from "../models/Job.js";
import { protect, allow } from "../middleware/auth.js";
const router = Router();
router.get("/", async (req, res, next) => {
  try {
    const q = String(req.query.q || "").trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const filter = { isActive: true };
    if (q) filter.$or = [{ title: new RegExp(q, "i") }, { company: new RegExp(q, "i") }, { skills: new RegExp(q, "i") }];
    res.json(await Job.find(filter).populate("recruiter", "name").sort({ createdAt: -1 }));
  } catch (e) { next(e); }
});
router.post("/", protect, allow("recruiter"), async (req, res, next) => {
  try {
    const { title, company, location, type, experience, description, requirements, skills, salary } = req.body;
    if (!title || !description) return res.status(400).json({ message: "Job title and description are required." });
    const job = await Job.create({ title, company: company || req.user.company || req.user.name, location, type, experience, description, requirements: requirements || [], skills: skills || [], salary, recruiter: req.user._id });
    res.status(201).json(job);
  } catch (e) { next(e); }
});
router.get("/mine", protect, allow("recruiter"), async (req, res, next) => {
  try { res.json(await Job.find({ recruiter: req.user._id }).sort({ createdAt: -1 })); } catch (e) { next(e); }
});
router.get("/:id", async (req, res, next) => {
  try { const job = await Job.findById(req.params.id).populate("recruiter", "name company"); if (!job) return res.status(404).json({ message: "Job not found." }); res.json(job); } catch (e) { next(e); }
});
router.put("/:id", protect, allow("recruiter"), async (req, res, next) => {
  try {
    const job = await Job.findOneAndUpdate({ _id: req.params.id, recruiter: req.user._id }, Object.fromEntries(["title","company","location","type","experience","description","requirements","skills","salary","isActive"].filter(k => k in req.body).map(k => [k, req.body[k]])), { new: true, runValidators: true });
    if (!job) return res.status(404).json({ message: "Job not found or not owned by you." });
    res.json(job);
  } catch (e) { next(e); }
});
router.delete("/:id", protect, allow("recruiter"), async (req, res, next) => {
  try {
    const job = await Job.findOneAndUpdate({ _id: req.params.id, recruiter: req.user._id }, { isActive: false }, { new: true });
    if (!job) return res.status(404).json({ message: "Job not found or not owned by you." });
    res.json({ message: "Job closed." });
  } catch (e) { next(e); }
});
export default router;
