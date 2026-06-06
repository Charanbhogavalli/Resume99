import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebaseAdmin";
import { generateResumeContent } from "@/lib/gemini";
import { generateLatexCode } from "@/lib/latexTemplate";
import { db as clientDb } from "@/lib/firebase";
import { doc, collection, setDoc } from "firebase/firestore";
import { StudentDoc } from "@/lib/types";

function calculateValidationReport(body: any) {
  const warnings: string[] = [];
  
  // Education Score
  let educationScore = 0;
  const edu = body.education || {};
  if (edu.college && edu.degree && edu.branch && edu.year && edu.graduationYear) {
    educationScore = 100;
  } else {
    educationScore = 50;
    warnings.push("Education details are partially incomplete.");
  }
  
  // Projects Score
  let projectsScore = 0;
  const projs = body.projects || [];
  if (projs.length >= 2) {
    projectsScore = 100;
  } else if (projs.length === 1) {
    projectsScore = 70;
    warnings.push("Consider adding a second project to strengthen your technical profile.");
  } else {
    projectsScore = 0;
    warnings.push("No projects listed. Adding at least one technical project is highly recommended.");
  }
  
  // Skills Score
  let skillsScore = 0;
  const sk = body.skills || {};
  const langCount = (sk.languages || []).length;
  const techCount = (sk.technologies || []).length;
  const toolCount = (sk.tools || []).length;
  if (langCount > 0 && techCount > 0) {
    skillsScore = 100;
  } else {
    skillsScore = Math.min(100, (langCount + techCount + toolCount) * 15);
    warnings.push("Add more technical skills, frameworks, and developer tools to pass automated screenings.");
  }
  
  // Achievements Score
  const hackathonsCount = (body.hackathons || []).length;
  const eventsCount = (body.events || []).length;
  const certsCount = (body.certifications || []).length;
  const codingCount = (body.codingProfiles || []).length;
  const leadershipCount = (body.leadership || []).length;
  
  const totalActCount = hackathonsCount + eventsCount + certsCount + codingCount + leadershipCount;
  let achievementsScore = 0;
  if (totalActCount >= 3) {
    achievementsScore = 100;
  } else if (totalActCount > 0) {
    achievementsScore = Math.min(100, 50 + (totalActCount * 15));
    warnings.push("Add more certifications, hackathons, coding profiles, or leadership activities.");
  } else {
    achievementsScore = 30;
    warnings.push("No extracurriculars, coding profiles, or leadership roles listed.");
  }
  
  const overallScore = Math.round((educationScore + projectsScore + skillsScore + achievementsScore) / 4);
  
  return {
    educationScore,
    projectsScore,
    skillsScore,
    achievementsScore,
    overallScore,
    warnings
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      email,
      phone,
      city = "",
      education,
      profiles = {},
      projects = [],
      hackathons = [],
      events = [],
      certifications = [],
      codingProfiles = [],
      leadership = [],
      skills = { languages: [], technologies: [], tools: [] }
    } = body;

    // Basic Validation of critical fields
    if (!name || !email || !phone || !education?.college || !education?.degree || !education?.branch) {
      return NextResponse.json(
        { error: "Missing required profile fields (name, email, phone, college, degree, branch)." },
        { status: 400 }
      );
    }

    const validationReport = calculateValidationReport(body);

    // Create a mock StudentDoc to pass to Gemini
    const studentDataTemplate: StudentDoc = {
      studentId: "",
      name,
      email,
      phone,
      city,
      education,
      profiles,
      projects,
      hackathons,
      events,
      certifications,
      codingProfiles,
      leadership,
      skills,
      paymentStatus: "unpaid",
      resumeStatus: "draft",
      currentVersion: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Call Gemini API to parse the natural answers into structured sections using updated Prompt rules
    const generatedResume = await generateResumeContent(studentDataTemplate);
    studentDataTemplate.generatedResume = generatedResume;

    // Generate LaTeX source code using Jake's template
    const latexCode = generateLatexCode(studentDataTemplate);
    studentDataTemplate.latexCode = latexCode;
    studentDataTemplate.validationReport = validationReport;

    // Setup initial version history
    studentDataTemplate.versions = [
      {
        versionNumber: 1,
        latexCode,
        generatedResume,
        pdfUrl: "",
        timestamp: new Date().toISOString(),
        changeLog: "Initial resume generation."
      }
    ];

    // Save student record in Firestore
    let studentId = "";
    if (adminDb) {
      const studentRef = adminDb.collection("students").doc();
      studentId = studentRef.id;
      await studentRef.set({ ...studentDataTemplate, studentId });
    } else if (clientDb) {
      const studentRef = doc(collection(clientDb, "students"));
      studentId = studentRef.id;
      await setDoc(studentRef, { ...studentDataTemplate, studentId });
    } else {
      throw new Error("No database instance initialized.");
    }

    return NextResponse.json({ studentId });
  } catch (error) {
    console.error("API /api/resume/generate error:", error);
    return NextResponse.json(
      { error: "Internal server error during resume generation." },
      { status: 500 }
    );
  }
}
