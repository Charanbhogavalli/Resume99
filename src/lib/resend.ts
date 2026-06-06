import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function sendResumeEmail(
  toEmail: string,
  studentName: string,
  pdfBuffer: Buffer,
  latexCode: string
) {
  if (!resend) {
    console.warn("RESEND_API_KEY is not defined. Skipping email sending.");
    return { success: false, message: "Resend API key missing." };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: "Resume99 <onboarding@resend.dev>", // Or a custom verified domain
      to: toEmail,
      subject: "Your Resume99 Resume Is Ready",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; line-height: 1.6; color: #111111; background-color: #FAF9F6;">
          <h2 style="color: #4F46E5; border-bottom: 2px solid #E5E7EB; padding-bottom: 10px;">Your Resume99 Resume is Ready!</h2>
          <p>Hi ${studentName},</p>
          <p>Great news! We have processed your responses, generated your professional resume, and completed our human review check. Your resume is fully optimized for ATS (Applicant Tracking Systems) and ready for recruiters.</p>
          
          <div style="background: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 16px; margin: 20px 0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
            <h4 style="margin: 0 0 10px 0; color: #111111;">What's Attached to this Email:</h4>
            <ul style="margin: 0; padding-left: 20px;">
              <li style="margin-bottom: 8px;"><strong>resume.pdf</strong> - Ready-to-use professional PDF resume.</li>
              <li style="margin-bottom: 8px;"><strong>resume.tex</strong> - Overleaf-compatible LaTeX source code.</li>
            </ul>
          </div>
          
          <h3 style="color: #111111; margin-top: 24px;">How to edit on Overleaf:</h3>
          <ol style="line-height: 1.8;">
            <li>Visit <a href="https://www.overleaf.com" target="_blank" style="color: #4F46E5; text-decoration: underline;">Overleaf.com</a> and sign up for a free account.</li>
            <li>Click <strong>New Project</strong> -> <strong>Blank Project</strong>, and name it "Resume".</li>
            <li>Open the project, delete all code inside the editor, and copy-paste the entire contents of the attached <strong>resume.tex</strong> file.</li>
            <li>Click <strong>Recompile</strong> to see your live PDF. You can edit any details or add new skills directly in the code!</li>
          </ol>

          <p style="margin-top: 30px;">Good luck with your job and internship hunt!</p>
          <p>Best regards,<br/><strong>Team Resume99</strong></p>
          
          <hr style="border: 0; border-top: 1px solid #E5E7EB; margin: 30px 0;" />
          <p style="font-size: 11px; color: #666666; text-align: center;">Resume99 — Professional ATS-friendly Resumes for Students. ₹99 flat rate.</p>
        </div>
      `,
      attachments: [
        {
          filename: `${studentName.replace(/\s+/g, "_")}_Resume.pdf`,
          content: pdfBuffer,
        },
        {
          filename: `${studentName.replace(/\s+/g, "_")}_Resume.tex`,
          content: Buffer.from(latexCode),
        },
      ],
    });

    if (error) {
      console.error("Resend error response:", error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error sending email via Resend:", error);
    return { success: false, error };
  }
}
