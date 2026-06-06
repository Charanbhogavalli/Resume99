"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { db } from "@/lib/firebase";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { 
  FileText, 
  Download, 
  Code, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Upload, 
  UploadCloud,
  ArrowLeft,
  Smartphone,
  ExternalLink,
  ShieldCheck
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import ResumePreview from "@/components/ResumePreview";

import { StudentDoc } from "@/lib/types";

export default function ResumePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const studentId = resolvedParams.id;
  const [student, setStudent] = useState<StudentDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [previewFile, setPreviewFile] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent));
  }, []);

  // Real-time Firestore sync
  useEffect(() => {
    if (!db) {
      setLoading(false);
      return;
    }

    const docRef = doc(db, "students", studentId);
    const unsubscribe = onSnapshot(docRef, (snapshot) => {
      if (snapshot.exists()) {
        setStudent(snapshot.data() as StudentDoc);
      }
      setLoading(false);
    }, (error) => {
      console.error("Firestore sync failed:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [studentId]);

  // Handle transaction screenshot selection and upload
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);

    try {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = async () => {
          // Downscale to max 800px width/height to optimize storage and stay under Firestore 1MB limits
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            alert("Could not compress image.");
            setUploading(false);
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          const compressedBase64 = canvas.toDataURL("image/jpeg", 0.7);

          // Update document with payment status and screenshot URL
          if (db) {
            const docRef = doc(db, "students", studentId);
            await updateDoc(docRef, {
              paymentStatus: "pending",
              paymentScreenshotUrl: compressedBase64,
              updatedAt: new Date().toISOString()
            });
          } else {
            alert("Database connection offline. Unable to upload screenshot.");
          }
          setUploading(false);
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Upload error:", error);
      alert("Failed to upload screenshot. Please try again.");
      setUploading(false);
    }
  };

  // Trigger client-side Overleaf TEX file download
  const handleDownloadTex = () => {
    if (!student?.latexCode) return;
    const element = document.createElement("a");
    const file = new Blob([student.latexCode || ""], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = `${student.name.replace(/\s+/g, "_")}_Resume.tex`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (loading) {
    return (
      <div className="flex-1 bg-[#FAF9F6] flex flex-col items-center justify-center p-12 min-h-screen">
        <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
        <p className="text-sm font-semibold text-gray-500 mt-4">Loading your resume dashboard...</p>
      </div>
    );
  }

  // Handle case where student does not exist (e.g. invalid URL)
  if (!student) {
    return (
      <div className="flex-1 bg-[#FAF9F6] flex flex-col items-center justify-center p-6 text-center min-h-screen space-y-6">
        <XCircle className="w-16 h-16 text-rose-500" />
        <div className="space-y-2">
          <h3 className="font-bold text-2xl font-serif">Resume Not Found</h3>
          <p className="text-sm text-gray-500 max-w-sm">The resume link you followed is invalid or has expired.</p>
        </div>
        <Link href="/" className="font-semibold text-sm px-5 py-2.5 bg-indigo-600 text-white rounded-lg shadow">
          Go to Homepage
        </Link>
      </div>
    );
  }

  // Map expected graduation date directly from the collected field
  const graduationYear = student.education?.graduationYear || "Expected Graduation: TBD";

  // UPI configuration for QR Code
  const upiId = process.env.NEXT_PUBLIC_UPI_ID || "7981517197-3@ibl"; // Decoded UPI ID from your PhonePe QR code
  const upiName = process.env.NEXT_PUBLIC_UPI_NAME || "L VENKATA CHARAN TEJA BHOGAVALLI";
  const upiLink = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(upiName)}&am=99&cu=INR&tn=Resume99-${studentId}`;
  const phonepeLink = `phonepe://pay?pa=${upiId}&pn=${encodeURIComponent(upiName)}&am=99&cu=INR&tn=Resume99-${studentId}`;

  // Formatting profiles for preview dynamically from the profiles record
  const previewProfiles = Object.entries(student.profiles || {})
    .filter(([_, url]) => !!url)
    .map(([platform, url]) => ({
      platform: platform.charAt(0).toUpperCase() + platform.slice(1),
      url
    }));

  const resumePreviewData = {
    name: student.name,
    email: student.email,
    phone: student.phone,
    college: student.education?.college || "",
    branch: student.education?.branch || "",
    year: student.education?.year || "",
    profiles: previewProfiles,
    skills: student.generatedResume?.skills || [],
    projects: student.generatedResume?.projects || [],
    achievements: student.generatedResume?.achievements || [],
    certifications: student.generatedResume?.certifications || []
  };

  return (
    <div className="flex-1 bg-[#FAF9F6] text-[#111111] flex flex-col min-h-screen">
      
      {/* Header */}
      <header className="border-b border-gray-200/50 bg-[#FAF9F6]/80 backdrop-blur-md h-16 flex items-center justify-between px-6 sticky top-0 z-40">
        <Link href="/" className="flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Dashboard</span>
        </Link>
        <span className="font-serif text-lg font-bold tracking-tight text-indigo-600">
          Resume99
        </span>
      </header>

      {/* Main Grid */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 md:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left column: Controls/Status (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Welcome Card */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-3">
            <h2 className="text-xl font-bold font-serif">Hello, {student.name}!</h2>
            <p className="text-xs font-semibold text-gray-500">
              College: <span className="text-gray-800">{student.education?.college}</span> • {student.education?.branch} ({student.education?.year})
            </p>
          </div>

          {/* PAYMENT FLOW CARD */}
          {student.paymentStatus === "unpaid" && (
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-md space-y-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-amber-50 border border-amber-100 text-amber-700 px-3 py-1 rounded-full">
                  <Smartphone className="w-3..5 h-3.5" />
                  <span>One-Time Payment Required</span>
                </div>
                <h3 className="text-2xl font-bold font-serif">Unlock Your Resume</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Your professional, ATS-optimized resume has been generated. Pay a one-time fee of <strong className="text-indigo-600 font-extrabold text-base">₹99</strong> to download the PDF and Overleaf TEX code.
                </p>
              </div>

              {/* Direct UPI Intent Redirection (All Devices) */}
              <div className="space-y-3">
                <a
                  href={phonepeLink}
                  className="w-full font-bold py-3.5 bg-[#5f259f] hover:bg-[#4e1c84] text-white rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm transform hover:-translate-y-0.5"
                >
                  <Smartphone className="w-4 h-4" />
                  Pay Directly via PhonePe
                </a>
                <a
                  href={upiLink}
                  className="w-full font-bold py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm transform hover:-translate-y-0.5"
                >
                  Pay via GPay, Paytm, or Others
                </a>
                <div className="flex items-center gap-3 my-4">
                  <div className="h-[1px] bg-gray-250 flex-1"></div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Or Scan QR Code</span>
                  <div className="h-[1px] bg-gray-250 flex-1"></div>
                </div>
              </div>

              {/* QR Code and details */}
              <div className="flex flex-col sm:flex-row items-center gap-6 bg-[#FAF9F6] border border-gray-150 p-4 rounded-xl">
                <div className="bg-white p-2.5 rounded-lg border border-gray-200">
                  <QRCodeSVG value={upiLink} size={120} />
                </div>
                <div className="space-y-2 text-center sm:text-left flex-1">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Scan with any UPI App</p>
                  <p className="text-sm font-bold text-gray-800">PhonePe, GPay, Paytm, BHIM</p>
                  <div className="pt-1 text-xs text-[#666666]">
                    <span className="font-bold">UPI ID:</span> <span className="font-mono text-gray-800 select-all">{upiId}</span>
                  </div>
                  <div className="text-xs text-[#666666]">
                    <span className="font-bold">Amount:</span> <span className="font-bold text-gray-800">₹99</span>
                  </div>
                </div>
              </div>

              {/* Upload Screenshot Selector */}
              <div className="space-y-3">
                <label className="block text-sm font-bold text-gray-800">
                  Upload Payment Screenshot
                </label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    id="screenshot-upload"
                    onChange={handleFileChange}
                    className="hidden"
                    disabled={uploading}
                  />
                  <label
                    htmlFor="screenshot-upload"
                    className={`w-full py-4 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${
                      uploading 
                        ? "bg-gray-50 border-gray-300 pointer-events-none" 
                        : "bg-gray-50/50 border-gray-200 hover:bg-gray-50 hover:border-indigo-400"
                    }`}
                  >
                    {uploading ? (
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-6 h-6 border-2 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                        <span className="text-xs font-semibold text-gray-500">Uploading screenshot...</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-1.5 text-center px-4">
                        <UploadCloud className="w-8 h-8 text-indigo-600" />
                        <span className="text-sm font-semibold text-gray-800">Click to choose image file</span>
                        <span className="text-xs text-gray-500">PNG, JPG, JPEG up to 5MB</span>
                      </div>
                    )}
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* PENDING VERIFICATION CARD */}
          {student.paymentStatus === "pending" && (
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-md space-y-4 text-center">
              <Clock className="w-16 h-16 text-indigo-600 mx-auto animate-pulse" />
              <div className="space-y-2">
                <h3 className="text-xl font-bold font-serif">Pending Human Review</h3>
                <p className="text-sm text-gray-600 leading-relaxed px-2">
                  Your payment screenshot has been uploaded successfully. Our admin team is verifying it and performing a final human formatting check.
                </p>
                <div className="bg-indigo-50 border border-indigo-100 text-indigo-800 py-2.5 px-4 rounded-xl text-xs font-semibold mt-4">
                  Guaranteed Delivery Within 24 Hours
                </div>
              </div>
            </div>
          )}

          {/* REJECTED PAYMENT CARD */}
          {student.paymentStatus === "rejected" && (
            <div className="bg-white rounded-2xl border border-rose-200 p-6 shadow-md space-y-6">
              <div className="space-y-2 text-center">
                <XCircle className="w-14 h-14 text-rose-500 mx-auto" />
                <h3 className="text-xl font-bold font-serif text-rose-800">Payment Rejected</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  The uploaded screenshot could not be verified by the admin. Please scan the QR code and upload a valid screenshot.
                </p>
              </div>

              {/* Direct UPI Intent Redirection (Mobile Only) */}
              {isMobile && (
                <div className="space-y-3">
                  <a
                    href={phonepeLink}
                    className="w-full font-bold py-3.5 bg-[#5f259f] hover:bg-[#4e1c84] text-white rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm transform hover:-translate-y-0.5"
                  >
                    <Smartphone className="w-4 h-4" />
                    Pay Directly via PhonePe
                  </a>
                  <a
                    href={upiLink}
                    className="w-full font-bold py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm transform hover:-translate-y-0.5"
                  >
                    Pay via GPay, Paytm, or Others
                  </a>
                  <div className="flex items-center gap-3 my-4">
                    <div className="h-[1px] bg-gray-250 flex-1"></div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Or Scan QR Code</span>
                    <div className="h-[1px] bg-gray-250 flex-1"></div>
                  </div>
                </div>
              )}

              {/* QR Code and details */}
              <div className="flex flex-col sm:flex-row items-center gap-6 bg-[#FAF9F6] border border-gray-150 p-4 rounded-xl">
                <div className="bg-white p-2.5 rounded-lg border border-gray-200">
                  <QRCodeSVG value={upiLink} size={120} />
                </div>
                <div className="space-y-2 text-center sm:text-left flex-1">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">UPI ID</p>
                  <p className="text-sm font-bold text-gray-800">{upiId}</p>
                  <div className="pt-1 text-xs text-[#666666]">
                    <span className="font-bold">Amount:</span> <span className="font-bold text-gray-800">₹99</span>
                  </div>
                </div>
              </div>

              {/* Upload Screenshot Selector */}
              <div className="space-y-3">
                <label className="block text-sm font-bold text-gray-800">
                  Upload Valid Screenshot
                </label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    id="screenshot-reupload"
                    onChange={handleFileChange}
                    className="hidden"
                    disabled={uploading}
                  />
                  <label
                    htmlFor="screenshot-reupload"
                    className={`w-full py-4 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${
                      uploading 
                        ? "bg-gray-50 border-gray-300 pointer-events-none" 
                        : "bg-gray-50/50 border-gray-200 hover:bg-gray-50 hover:border-indigo-400"
                    }`}
                  >
                    {uploading ? (
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-6 h-6 border-2 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                        <span className="text-xs font-semibold text-gray-500">Uploading screenshot...</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-1.5 text-center px-4">
                        <Upload className="w-8 h-8 text-indigo-600" />
                        <span className="text-sm font-semibold text-gray-800">Click to choose image file</span>
                      </div>
                    )}
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* APPROVED DELIVERED CARD */}
          {student.paymentStatus === "approved" && (
            <div className="bg-white rounded-2xl border border-emerald-200 p-6 shadow-md space-y-6">
              <div className="space-y-2 text-center">
                <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto" />
                <h3 className="text-2xl font-bold font-serif text-emerald-800">Resume Approved!</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Your payment has been verified and your resume is ready. It has also been dispatched to your email address: <strong className="text-gray-800">{student.email}</strong>.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <a
                  href={`/api/resume/pdf?id=${studentId}`}
                  target="_blank"
                  className="w-full font-bold px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg transition-transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
                >
                  <Download className="w-5 h-5" />
                  Download Resume PDF
                </a>
                <button
                  onClick={handleDownloadTex}
                  className="w-full font-bold px-6 py-3.5 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
                >
                  <Code className="w-5 h-5 text-gray-500" />
                  Download Overleaf TEX Code
                </button>
              </div>

              {/* Overleaf Instructions */}
              <div className="border-t border-gray-100 pt-5 space-y-3 text-xs text-[#666666]">
                <h4 className="font-bold text-gray-800 uppercase tracking-wide">How to use Overleaf:</h4>
                <ol className="list-decimal list-outside pl-4 space-y-1.5 leading-relaxed">
                  <li>Download the Overleaf TEX Code file using the button above.</li>
                  <li>Go to <a href="https://overleaf.com" target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline inline-flex items-center gap-0.5">Overleaf.com <ExternalLink className="w-3 h-3 inline" /></a> and sign in.</li>
                  <li>Create a new blank project and open it.</li>
                  <li>Copy and paste the entire contents of the downloaded <code>.tex</code> file into the editor, then click <strong>Recompile</strong>.</li>
                </ol>
              </div>
            </div>
          )}

        </div>

        {/* Right column: Interactive Resume Preview (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif font-bold text-lg">Interactive Resume Preview</h3>
            <span className="text-xs bg-gray-100 border border-gray-200/50 px-2.5 py-1 rounded-md text-gray-500 font-semibold uppercase tracking-wider">
              {student.paymentStatus === "approved" ? "Unlocked PDF" : "Locked Preview"}
            </span>
          </div>
          <ResumePreview 
            data={resumePreviewData} 
            isWatermarked={student.paymentStatus !== "approved"} 
          />
        </div>

      </main>

    </div>
  );
}
