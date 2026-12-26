import { Router } from "express";
import Application from "../models/Application.js";
import Job from "../models/Job.js";
import { protect, allow } from "../middleware/auth.js";
const router = Router();

const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const mentions = (text, skill) => new RegExp(`(?<![A-Za-z0-9])${escape(skill.trim())}(?![A-Za-z0-9+#])`, "i").test(text);
function fallbackAnalysis(resume, job) {
  const skills = [...new Set((job.skills || []).filter(s => s.trim()))];
  const matched = skills.filter(s => mentions(resume, s));
  const missing = skills.filter(s => !matched.includes(s));
  const score = skills.length ? Math.round(matched.length / skills.length * 100) : null;
  return { score, summary: skills.length ? "Keyword check of the job's listed skills against the resume. It does not judge experience level. Configure Gemini for a deeper review." : "This job lists no required skills, so no score was calculated.", matchedSkills: matched, missingSkills: missing, strengths: matched.length ? [`Resume mentions ${matched.length} of ${skills.length} listed skill(s).`] : [], recommendations: [...(missing.length ? [`Ask about: ${missing.join(", ")}.`] : []), ...(job.requirements || []).map(r => `Verify: ${r}`)], analyzedAt: new Date() };
}
async function geminiAnalysis(resume, job) {
  if (!process.env.GEMINI_API_KEY) return null;
  const prompt = `You are an assistant helping a recruiter review job-related evidence. Do not infer age, gender, race, religion, disability, or other sensitive traits. Do not make a hiring decision. Compare the resume with the job description and return ONLY valid JSON with keys score (0-100), summary, matchedSkills (array), missingSkills (array), strengths (array), recommendations (array). Explain evidence and uncertainty. Job title: ${job.title}. Job description: ${job.description}. Required skills: ${(job.skills || []).join(", ")}. Resume: ${resume.slice(0, 18000)}`;
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || "gemini-3.6-flash"}:generateContent?key=${process.env.GEMINI_API_KEY}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: 0.2 } })
  });
  if (!response.ok) throw new Error("Gemini request failed. Check the API key and model configuration.");
  const data = await response.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) throw new Error("Gemini returned an empty response.");
  return { ...JSON.parse(raw), analyzedAt: new Date() };
}
router.post("/analyze/:applicationId", protect, allow("recruiter"), async (req, res, next) => {
  try {
    const app = await Application.findById(req.params.applicationId).populate("job");
    if (!app || String(app.job.recruiter) !== String(req.user._id)) return res.status(404).json({ message: "Application not found." });
    if (!app.resumeText) return res.status(400).json({ message: "The candidate has not uploaded a resume for this application." });
    const analysis = await geminiAnalysis(app.resumeText, app.job) || fallbackAnalysis(app.resumeText, app.job);
    app.aiAnalysis = analysis; await app.save();
    res.json({ analysis, mode: process.env.GEMINI_API_KEY ? "Gemini AI" : "Rule-based fallback" });
  } catch (e) { next(e); }
});
router.post("/interview-questions", protect, allow("recruiter"), async (req, res, next) => {
  try {
    const { title, skills = [], level = "Entry level" } = req.body;
    if (!title) return res.status(400).json({ message: "Job title is required." });
    if (!process.env.GEMINI_API_KEY) return res.json({ questions: [`Explain a project where you used ${skills[0] || "a relevant technology"}.`, "How do you debug a difficult technical issue?", "Describe a time you received feedback and acted on it.", "How would you approach a new requirement with unclear details?", "What trade-offs would you consider when designing a solution?"], mode: "Template fallback" });
    const prompt = `Generate 8 fair, job-related interview questions for ${level} ${title}. Skills: ${skills.join(", ")}. Return only JSON: {"questions":["..."]}. Avoid personal or protected-attribute questions.`;
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || "gemini-3.6-flash"}:generateContent?key=${process.env.GEMINI_API_KEY}`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:"application/json"}}) });
    if (!r.ok) throw new Error("Gemini request failed.");
    const data = await r.json(); res.json({ ...JSON.parse(data.candidates[0].content.parts[0].text), mode: "Gemini AI" });
  } catch (e) { next(e); }
});
export default router;
