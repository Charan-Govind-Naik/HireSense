import mongoose from "mongoose";
const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
  candidate: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  resumeText: { type: String, default: "" },
  resumeFileName: { type: String, default: "" },
  coverLetter: { type: String, default: "" },
  status: { type: String, enum: ["Submitted", "Reviewing", "Shortlisted", "Rejected"], default: "Submitted" },
  aiAnalysis: {
    score: Number, summary: String, matchedSkills: [String], missingSkills: [String],
    strengths: [String], recommendations: [String], analyzedAt: Date
  }
}, { timestamps: true });
applicationSchema.index({ job: 1, candidate: 1 }, { unique: true });
export default mongoose.model("Application", applicationSchema);
