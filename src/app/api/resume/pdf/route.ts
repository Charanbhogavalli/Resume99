import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebaseAdmin";
import { renderToBuffer } from "@react-pdf/renderer";
import React from "react";
import ResumePDFDocument from "@/components/ResumePDFDocument";
import { db as clientDb } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const isAdminBypass = searchParams.get("admin") === "true";

    if (!id) {
      return NextResponse.json({ error: "Missing student id parameter." }, { status: 400 });
    }

    // Retrieve student document from Firestore
    let studentData: any = null;

    if (adminDb) {
      const studentDoc = await adminDb.collection("students").doc(id).get();
      if (!studentDoc.exists) {
        return NextResponse.json({ error: "Student not found." }, { status: 404 });
      }
      studentData = studentDoc.data();
    } else if (clientDb) {
      const studentDocRef = doc(clientDb, "students", id);
      const studentDoc = await getDoc(studentDocRef);
      if (!studentDoc.exists()) {
        return NextResponse.json({ error: "Student not found." }, { status: 404 });
      }
      studentData = studentDoc.data();
    } else {
      return NextResponse.json({ error: "No database instance available." }, { status: 550 });
    }

    // Verify payment status (only approved students or admin bypass can download)
    if (studentData?.paymentStatus !== "approved" && !isAdminBypass) {
      return NextResponse.json(
        { error: "Payment not verified. Download is locked." },
        { status: 403 }
      );
    }

    const previewProfiles = Object.entries(studentData?.profiles || {})
      .filter(([_, url]) => !!url)
      .map(([platform, url]) => ({
        platform: platform.charAt(0).toUpperCase() + platform.slice(1),
        url: url as string
      }));

    const dataForPdf = {
      name: studentData?.name || "",
      email: studentData?.email || "",
      phone: studentData?.phone || "",
      college: studentData?.education?.college || "",
      branch: studentData?.education?.branch || "",
      year: studentData?.education?.year || "",
      skills: studentData?.generatedResume?.skills || [],
      projects: studentData?.generatedResume?.projects || [],
      achievements: studentData?.generatedResume?.achievements || [],
      certifications: studentData?.generatedResume?.certifications || [],
      profiles: previewProfiles
    };

    // Render the React-PDF document to a buffer
    const pdfBuffer = await renderToBuffer(
      React.createElement(ResumePDFDocument, { data: dataForPdf }) as any
    );

    // Set headers to trigger file download in browser
    const filename = `${dataForPdf.name.replace(/\s+/g, "_")}_Resume.pdf`;
    return new Response(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": pdfBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("Error generating PDF at /api/resume/pdf:", error);
    return NextResponse.json(
      { error: "Internal server error during PDF generation." },
      { status: 500 }
    );
  }
}
