import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebaseAdmin";
import { db as clientDb } from "@/lib/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { generateResumeContent } from "@/lib/gemini";
import { generateLatexCode } from "@/lib/latexTemplate";
import { sendResumeEmail } from "@/lib/resend";
import { renderToBuffer } from "@react-pdf/renderer";
import React from "react";
import ResumePDFDocument from "@/components/ResumePDFDocument";
import { StudentDoc, StructuredResume } from "@/lib/types";

// Dynamic PDF Generation helper using React-PDF
async function compilePdfBuffer(studentData: StudentDoc) {
  // Format profiles for preview dynamically from the profiles record
  const previewProfiles = Object.entries(studentData.profiles || {})
    .filter(([_, url]) => !!url)
    .map(([platform, url]) => ({
      platform: platform.charAt(0).toUpperCase() + platform.slice(1),
      url: url as string
    }));

  const dataForPdf = {
    name: studentData.name,
    email: studentData.email,
    phone: studentData.phone,
    college: studentData.education?.college || "",
    branch: studentData.education?.branch || "",
    year: studentData.education?.year || "",
    skills: studentData.generatedResume?.skills || [],
    projects: studentData.generatedResume?.projects || [],
    achievements: studentData.generatedResume?.achievements || [],
    certifications: studentData.generatedResume?.certifications || [],
    profiles: previewProfiles
  };

  return await renderToBuffer(
    React.createElement(ResumePDFDocument, { data: dataForPdf }) as any
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { studentId, action, generatedResume: customResumeData } = body;

    if (!studentId || !action) {
      return NextResponse.json({ error: "Missing parameters: studentId or action." }, { status: 400 });
    }

    let studentData: StudentDoc | null = null;
    let isStudentExists = false;

    // Database lookup using fallback context
    if (adminDb) {
      const studentDoc = await adminDb.collection("students").doc(studentId).get();
      isStudentExists = studentDoc.exists;
      if (isStudentExists) {
        studentData = studentDoc.data() as StudentDoc;
      }
    } else if (clientDb) {
      const studentDocRef = doc(clientDb, "students", studentId);
      const studentDoc = await getDoc(studentDocRef);
      isStudentExists = studentDoc.exists();
      if (isStudentExists) {
        studentData = studentDoc.data() as StudentDoc;
      }
    } else {
      throw new Error("No database instance initialized.");
    }

    if (!isStudentExists || !studentData) {
      return NextResponse.json({ error: "Student record not found." }, { status: 404 });
    }

    // Helper to perform update operations
    const updateStudentRef = async (fields: Partial<StudentDoc>) => {
      if (adminDb) {
        await adminDb.collection("students").doc(studentId).update(fields);
      } else if (clientDb) {
        const studentDocRef = doc(clientDb, "students", studentId);
        await updateDoc(studentDocRef, fields as any);
      }
    };

    // 1. APPROVE ACTION (Direct verification without edits)
    if (action === "approve" && !customResumeData) {
      // Compile PDF buffer
      const pdfBuffer = await compilePdfBuffer(studentData);

      // Dispatch congratulations email with attachments
      const emailResult = await sendResumeEmail(
        studentData.email,
        studentData.name,
        pdfBuffer,
        studentData.latexCode || ""
      );

      await updateStudentRef({
        paymentStatus: "approved",
        resumeStatus: emailResult.success ? "delivered" : "generated",
        updatedAt: new Date().toISOString()
      });

      return NextResponse.json({ success: true, emailSent: emailResult.success });
    }

    // 2. REJECT ACTION (Resets payment upload dropzone)
    if (action === "reject") {
      await updateStudentRef({
        paymentStatus: "rejected",
        paymentScreenshotUrl: "", // Clear invalid proof
        updatedAt: new Date().toISOString()
      });
      return NextResponse.json({ success: true });
    }

    // 3. REGENERATE ACTION (Triggers Gemini AI processing again)
    if (action === "regenerate") {
      // Re-run Gemini parsing directly on the studentData object
      const newGeneratedResume = await generateResumeContent(studentData);

      const mockUpdatedStudent = {
        ...studentData,
        generatedResume: newGeneratedResume
      };

      // Re-compile LaTeX
      const newLatexCode = generateLatexCode(mockUpdatedStudent);
      mockUpdatedStudent.latexCode = newLatexCode;

      // Handle versioning
      const currentVersions = studentData.versions || [];
      const nextVersionNumber = (studentData.currentVersion || 1) + 1;
      const newVersion = {
        versionNumber: nextVersionNumber,
        latexCode: newLatexCode,
        generatedResume: newGeneratedResume,
        pdfUrl: "",
        timestamp: new Date().toISOString(),
        changeLog: "AI regeneration requested by admin."
      };

      await updateStudentRef({
        generatedResume: newGeneratedResume,
        latexCode: newLatexCode,
        currentVersion: nextVersionNumber,
        versions: [...currentVersions, newVersion],
        updatedAt: new Date().toISOString()
      });

      return NextResponse.json({ success: true });
    }

    // 4. SAVE & RECOMPILE ACTION (Edits JSON and delivers)
    if (action === "save_and_recompile" || (action === "approve" && customResumeData)) {
      const dataToSave = customResumeData as StructuredResume;

      const mockUpdatedStudent = {
        ...studentData,
        generatedResume: dataToSave
      };

      // Compile LaTeX code with custom details
      const newLatexCode = generateLatexCode(mockUpdatedStudent);
      mockUpdatedStudent.latexCode = newLatexCode;

      // Compile PDF buffer from modified details
      const pdfBuffer = await compilePdfBuffer(mockUpdatedStudent);

      // Send the email with the customized attachments
      const emailResult = await sendResumeEmail(
        studentData.email,
        studentData.name,
        pdfBuffer,
        newLatexCode
      );

      // Handle version history update
      const currentVersions = studentData.versions || [];
      const nextVersionNumber = (studentData.currentVersion || 1) + 1;
      const newVersion = {
        versionNumber: nextVersionNumber,
        latexCode: newLatexCode,
        generatedResume: dataToSave,
        pdfUrl: "",
        timestamp: new Date().toISOString(),
        changeLog: "Admin JSON edit and approval."
      };

      // Save to database
      await updateStudentRef({
        generatedResume: dataToSave,
        latexCode: newLatexCode,
        paymentStatus: "approved",
        resumeStatus: emailResult.success ? "delivered" : "generated",
        currentVersion: nextVersionNumber,
        versions: [...currentVersions, newVersion],
        updatedAt: new Date().toISOString()
      });

      return NextResponse.json({ success: true, emailSent: emailResult.success });
    }

    // 5. MANUAL EMAIL TRIGGER ACTION
    if (action === "send_email") {
      const pdfBuffer = await compilePdfBuffer(studentData);
      
      const emailResult = await sendResumeEmail(
        studentData.email,
        studentData.name,
        pdfBuffer,
        studentData.latexCode || ""
      );

      if (emailResult.success) {
        await updateStudentRef({
          resumeStatus: "delivered",
          updatedAt: new Date().toISOString()
        });
      }

      return NextResponse.json({ success: emailResult.success, error: emailResult.error });
    }

    return NextResponse.json({ error: "Invalid action specified." }, { status: 400 });
  } catch (error) {
    console.error("API /api/admin/action error:", error);
    return NextResponse.json(
      { error: "Internal server error during admin operation." },
      { status: 500 }
    );
  }
}
