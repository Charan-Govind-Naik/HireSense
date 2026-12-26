import pdf from "pdf-parse/lib/pdf-parse.js";
import mammoth from "mammoth";
const unreadable = () => { throw Object.assign(new Error("Could not read this file. It may be damaged or password protected."), { status: 400 }); };
export async function extractResumeText(file) {
  const name = file.originalname.toLowerCase();
  if (name.endsWith(".pdf")) {
    const data = await pdf(new Uint8Array(file.buffer)).catch(unreadable);
    return data.text.slice(0, 30000);
  }
  if (name.endsWith(".docx")) {
    const data = await mammoth.extractRawText({ buffer: file.buffer }).catch(unreadable);
    return data.value.slice(0, 30000);
  }
  throw Object.assign(new Error("Please upload a PDF or DOCX resume."), { status: 400 });
}
