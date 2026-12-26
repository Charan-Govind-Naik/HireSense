import mongoose from "mongoose";
const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  company: { type: String, required: true, trim: true },
  location: { type: String, default: "Remote" },
  type: { type: String, default: "Full-time" },
  experience: { type: String, default: "Entry level" },
  description: { type: String, required: true },
  requirements: [{ type: String }],
  skills: [{ type: String }],
  salary: { type: String, default: "Not disclosed" },
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });
export default mongoose.model("Job", jobSchema);
