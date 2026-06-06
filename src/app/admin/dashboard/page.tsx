"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { auth, db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy, doc, updateDoc } from "firebase/firestore";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { 
  FileText, 
  Search, 
  Filter, 
  Check, 
  X, 
  RefreshCw, 
  Download, 
  Mail, 
  Eye, 
  LogOut,
  Edit3,
  Save,
  CheckCircle,
  Smartphone,
  AlertTriangle
} from "lucide-react";

import { StudentDoc } from "@/lib/types";

const mockStudents: StudentDoc[] = [
  {
    studentId: "student-1",
    name: "Aarav Sharma",
    email: "aarav.sharma@college.edu",
    phone: "+91 99887 76655",
    city: "Mumbai",
    education: {
      college: "Indian Institute of Technology, Bombay",
      degree: "Bachelor of Technology",
      branch: "CSE",
      year: "3rd Year",
      cgpa: "9.2",
      graduationYear: "May 2027"
    },
    profiles: {
      linkedin: "https://linkedin.com/in/aarav",
      github: "https://github.com/aarav"
    },
    projects: [
      {
        name: "Personal Portfolio Platform",
        category: "Web App",
        problem: "Inefficient personal resume sharing",
        targetUsers: "Recruiters",
        description: "Portfolio site showcasing coding statistics.",
        techStack: { frontend: "HTML, CSS, JS" },
        urls: {},
        team: { isTeam: false },
        features: ["Responsive design"],
        challenge: { problem: "CSS layout bugs", solution: "Flexbox structures" },
        status: "Completed"
      }
    ],
    hackathons: [],
    events: [],
    certifications: [
      {
        name: "Introduction to Databases",
        provider: "Stanford"
      }
    ],
    codingProfiles: [],
    leadership: [],
    skills: {
      languages: ["C++", "SQL", "JavaScript"],
      technologies: ["React", "HTML/CSS"],
      tools: ["VS Code", "Git"]
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    paymentStatus: "pending",
    resumeStatus: "draft",
    paymentScreenshotUrl: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    generatedResume: {
      skills: [
        { category: "Languages", items: ["C++", "SQL", "JavaScript"] },
        { category: "Databases & Web", items: ["DBMS", "MongoDB", "HTML/CSS"] }
      ],
      projects: [
        {
          title: "Personal Portfolio Platform",
          technologies: "JavaScript, HTML5, CSS3, GitHub Pages",
          description: [
            "Engineered a fully responsive portfolio site showcasing coding statistics and project repositories.",
            "Optimized client-side rendering speed, reducing load time by 30% through structured image asset sizing."
          ]
        }
      ],
      achievements: [
        "Collaborated with an engineering team of 3 at the college Hackathon to design a database prototype.",
        "Competed regularly in algorithmic coding challenges on LeetCode to improve problem-solving speed."
      ],
      certifications: ["Introduction to Databases (Stanford Certification)"],
      summary: "Aspiring software developer studying Computer Science at IIT Bombay. Experienced in database design and web development, seeking an internship."
    },
    latexCode: "% Mock Latex code",
    currentVersion: 1
  },
  {
    studentId: "student-2",
    name: "Sneha Patel",
    email: "sneha.patel@gmail.com",
    phone: "+91 98765 43210",
    city: "Bangalore",
    education: {
      college: "Vellore Institute of Technology",
      degree: "Bachelor of Technology",
      branch: "ECE",
      year: "4th Year",
      graduationYear: "May 2026"
    },
    profiles: {},
    projects: [],
    hackathons: [],
    events: [],
    certifications: [],
    codingProfiles: [],
    leadership: [],
    skills: { languages: [], technologies: [], tools: [] },
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    paymentStatus: "approved",
    resumeStatus: "delivered",
    generatedResume: { skills: [], projects: [], achievements: [], certifications: [], summary: "" },
    latexCode: "",
    currentVersion: 1
  }
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [students, setStudents] = useState<StudentDoc[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<StudentDoc | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isMockMode, setIsMockMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Edit fields
  const [isEditingJson, setIsEditingJson] = useState(false);
  const [jsonEditText, setJsonEditText] = useState("");
  const [jsonError, setJsonError] = useState("");

  // Verify Admin Session
  useEffect(() => {
    const isMockAdmin = localStorage.getItem("resume99_mock_admin") === "true";

    // If not mock admin and no auth configured, redirect to login
    if (!isMockAdmin && !auth) {
      router.push("/admin");
      return;
    }

    let unsubscribeAuth: (() => void) | undefined;

    if (!isMockAdmin && auth) {
      unsubscribeAuth = onAuthStateChanged(auth, (user) => {
        if (!user) {
          router.push("/admin");
        }
      });
    }

    // Default to mock mode first, then let firestore loader upgrade it to real mode if successful
    setIsMockMode(true);
    let unsubscribeSnapshot: (() => void) | undefined;

    if (db) {
      // Fetch live students from Firestore
      const q = query(collection(db, "students"), orderBy("createdAt", "desc"));
      unsubscribeSnapshot = onSnapshot(q, (snapshot) => {
        const studentData: StudentDoc[] = [];
        snapshot.forEach((doc) => {
          studentData.push(doc.data() as StudentDoc);
        });
        setStudents(studentData);
        if (studentData.length > 0 && !selectedStudent) {
          setSelectedStudent(studentData[0]);
        }
        setIsMockMode(false); // Succeeded in reading real firestore! Upgrade to live database mode.
        setLoading(false);
      }, (error) => {
        console.error("Failed to fetch Firestore students, falling back to mock data:", error);
        setIsMockMode(true);
        setStudents(mockStudents);
        if (mockStudents.length > 0 && !selectedStudent) {
          setSelectedStudent(mockStudents[0]);
        }
        setLoading(false);
      });
    } else {
      setIsMockMode(true);
      setStudents(mockStudents);
      if (mockStudents.length > 0 && !selectedStudent) {
        setSelectedStudent(mockStudents[0]);
      }
      setLoading(false);
    }

    return () => {
      if (unsubscribeAuth) unsubscribeAuth();
      if (unsubscribeSnapshot) unsubscribeSnapshot();
    };
  }, [router, selectedStudent]);

  const handleLogout = async () => {
    localStorage.removeItem("resume99_mock_admin");
    if (auth) {
      try {
        await signOut(auth);
      } catch (e) {
        console.error("Sign out error:", e);
      }
    }
    router.push("/admin");
  };

  // Perform Student actions via Server Actions / Route Handlers
  const handleStudentAction = async (action: "approve" | "reject" | "regenerate" | "send_email", customData?: any) => {
    if (!selectedStudent) return;
    setActionLoading(true);

    if (isMockMode) {
      // Mock actions for presentation/local testing
      const updatedList = students.map((st) => {
        if (st.studentId === selectedStudent.studentId) {
          const updated = { ...st };
          if (action === "approve") {
            updated.paymentStatus = "approved" as const;
            updated.resumeStatus = "delivered";
          } else if (action === "reject") {
            updated.paymentStatus = "rejected" as const;
          } else if (action === "regenerate") {
            alert("Gemini AI API trigger: mock regenerates OK.");
          }
          if (customData) {
            updated.generatedResume = customData;
          }
          return updated;
        }
        return st;
      });
      setStudents(updatedList);
      const matched = updatedList.find(s => s.studentId === selectedStudent.studentId);
      if (matched) setSelectedStudent(matched);
      setIsEditingJson(false);
      setActionLoading(false);
      return;
    }

    try {
      const payload: any = {
        studentId: selectedStudent.studentId,
        action
      };
      if (customData) {
        payload.generatedResume = customData;
      }

      const response = await fetch("/api/admin/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (response.ok) {
        setIsEditingJson(false);
        alert(`Action '${action}' succeeded!`);
      } else {
        alert(result.error || "Action failed.");
      }
    } catch (e) {
      console.error(e);
      alert("Something went wrong while running the action.");
    } finally {
      setActionLoading(false);
    }
  };

  // Handle saving customized JSON resume
  const handleSaveJsonEdit = () => {
    setJsonError("");
    try {
      const parsed = JSON.parse(jsonEditText);
      if (!parsed.skills || !parsed.projects || !parsed.achievements || !parsed.certifications) {
        setJsonError("JSON must contain fields: skills, projects, achievements, certifications, summary");
        return;
      }
      handleStudentAction("approve", parsed); // Saves changes and approves/recompiles
    } catch (e: any) {
      setJsonError(`Invalid JSON format: ${e.message}`);
    }
  };

  // Setup JSON editor initial state
  const startEditingJson = () => {
    if (!selectedStudent) return;
    setJsonEditText(JSON.stringify(selectedStudent.generatedResume, null, 2));
    setJsonError("");
    setIsEditingJson(true);
  };

  // Search & Filter computation
  const filteredStudents = students.filter((s) => {
    const matchesSearch = 
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.education?.college || "").toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = 
      statusFilter === "all" || 
      s.paymentStatus === statusFilter;

    return matchesSearch && matchesFilter;
  });

  // Client-side text download of TEX
  const downloadTexFile = (student: StudentDoc) => {
    const element = document.createElement("a");
    const file = new Blob([student.latexCode || ""], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = `${student.name.replace(/\s+/g, "_")}_Resume.tex`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="flex-1 bg-[#FAF9F6] text-[#111111] flex flex-col min-h-screen">
      
      {/* Navbar */}
      <header className="border-b border-gray-200 bg-white h-16 flex items-center justify-between px-6 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2 font-serif text-lg font-bold tracking-tight text-indigo-600">
            <span className="bg-indigo-600 text-white rounded-md p-1.5 flex items-center justify-center shadow-sm">
              <FileText className="w-4 h-4" />
            </span>
            <span>Resume99</span>
          </Link>
          <span className="text-xs bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded font-semibold tracking-wide uppercase">
            Admin Panel {isMockMode && "(Demo)"}
          </span>
        </div>
        
        <button 
          onClick={handleLogout} 
          className="text-xs font-bold text-gray-500 hover:text-gray-900 border border-gray-200 hover:bg-gray-50 bg-white px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all shadow-sm"
        >
          <LogOut className="w-3.5 h-3.5" />
          Log Out
        </button>
      </header>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center p-12">
          <div className="w-8 h-8 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-gray-500 mt-3">Fetching students list...</p>
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden h-[calc(100vh-64px)]">
          
          {/* LEFT: Students Table/List (5 cols) */}
          <div className="lg:col-span-5 border-r border-gray-200 bg-white flex flex-col h-full overflow-hidden">
            
            {/* Search & Filter controls */}
            <div className="p-4 border-b border-gray-150 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                <input
                  type="text"
                  placeholder="Search by name, email, college..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl focus:border-indigo-600 focus:outline-none bg-gray-50/50 text-xs font-semibold"
                />
              </div>

              {/* Status Tabs */}
              <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
                {["all", "pending", "approved", "rejected"].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setStatusFilter(filter)}
                    className={`flex-1 text-center py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all ${
                      statusFilter === filter 
                        ? "bg-white text-indigo-700 shadow-sm" 
                        : "text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
              {filteredStudents.length === 0 ? (
                <div className="p-8 text-center text-sm text-gray-400 font-semibold">
                  No students match these criteria.
                </div>
              ) : (
                filteredStudents.map((st) => {
                  const selected = selectedStudent?.studentId === st.studentId;
                  const formattedDate = new Date(st.createdAt).toLocaleDateString("en-IN", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit"
                  });

                  return (
                    <button
                      key={st.studentId}
                      onClick={() => {
                        setSelectedStudent(st);
                        setIsEditingJson(false);
                      }}
                      className={`w-full p-4 text-left transition-colors flex flex-col gap-1.5 border-l-4 ${
                        selected 
                          ? "bg-indigo-50/35 border-l-indigo-600" 
                          : "border-l-transparent hover:bg-gray-50/50"
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <span className="font-bold text-sm text-gray-900">{st.name}</span>
                        <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                          st.paymentStatus === "approved" 
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                            : st.paymentStatus === "pending" 
                            ? "bg-indigo-50 text-indigo-700 border border-indigo-100 animate-pulse" 
                            : st.paymentStatus === "rejected"
                            ? "bg-rose-50 text-rose-700 border border-rose-100"
                            : "bg-gray-100 text-gray-600 border border-gray-200"
                        }`}>
                          {st.paymentStatus}
                        </span>
                      </div>
                      <div className="text-xs text-[#666666] truncate">{st.education?.college}</div>
                      <div className="flex justify-between items-center text-[10px] text-gray-400 font-semibold mt-1">
                        <span>{st.email}</span>
                        <span>{formattedDate}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* RIGHT: Detail Inspector (7 cols) */}
          <div className="lg:col-span-7 bg-[#FAF9F6] h-full overflow-y-auto p-6 space-y-6">
            {selectedStudent ? (
              <div className="space-y-6 max-w-3xl">
                
                {/* Profile Header card */}
                <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-1">
                    <h2 className="text-xl font-bold font-serif">{selectedStudent.name}</h2>
                    <p className="text-xs font-semibold text-gray-500">
                      {selectedStudent.email} • {selectedStudent.phone} • {selectedStudent.education?.branch} ({selectedStudent.education?.year})
                    </p>
                  </div>
                  
                  {/* Action buttons */}
                  <div className="flex flex-wrap gap-2">
                    {selectedStudent.paymentStatus === "pending" && (
                      <>
                        <button
                          onClick={() => handleStudentAction("approve")}
                          disabled={actionLoading}
                          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-sm text-xs font-bold flex items-center gap-1.5 transition-all transform hover:-translate-y-0.5"
                        >
                          <Check className="w-4 h-4" />
                          Approve
                        </button>
                        <button
                          onClick={() => handleStudentAction("reject")}
                          disabled={actionLoading}
                          className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-sm text-xs font-bold flex items-center gap-1.5 transition-all transform hover:-translate-y-0.5"
                        >
                          <X className="w-4 h-4" />
                          Reject
                        </button>
                      </>
                    )}
                    {selectedStudent.paymentStatus === "approved" && (
                      <>
                        <a
                          href={`/api/resume/pdf?id=${selectedStudent.studentId}&admin=true`}
                          target="_blank"
                          className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
                        >
                          <Download className="w-3.5 h-3.5" />
                          PDF
                        </a>
                        <button
                          onClick={() => downloadTexFile(selectedStudent)}
                          className="px-3 py-2 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
                        >
                          <FileText className="w-3.5 h-3.5 text-gray-400" />
                          TEX
                        </button>
                        <button
                          onClick={() => handleStudentAction("send_email")}
                          disabled={actionLoading}
                          className="px-3 py-2 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
                        >
                          <Mail className="w-3.5 h-3.5 text-gray-400" />
                          Email
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => handleStudentAction("regenerate")}
                      disabled={actionLoading}
                      className="px-3 py-2 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
                      title="Triggers Gemini compilation again"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-gray-400" />
                      Regen AI
                    </button>
                  </div>
                </div>

                {/* Screenshot Viewer */}
                {selectedStudent.paymentScreenshotUrl && (
                  <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-3">
                    <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-indigo-600" />
                      Payment Screenshot Verification
                    </h3>
                    <div className="border border-gray-200 rounded-xl overflow-hidden max-h-[300px] flex items-center justify-center bg-gray-50 relative group">
                      <img 
                        src={selectedStudent.paymentScreenshotUrl} 
                        alt="UPI Screenshot" 
                        className="object-contain max-h-[300px] w-auto transition-transform duration-300 hover:scale-105"
                      />
                    </div>
                  </div>
                )}

                {/* AI generated structure or JSON edit form */}
                <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2">
                      <Edit3 className="w-4 h-4 text-indigo-600" />
                      Resume Content Review
                    </h3>
                    
                    {!isEditingJson ? (
                      <button
                        onClick={startEditingJson}
                        className="px-2.5 py-1 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-lg transition-colors flex items-center gap-1"
                      >
                        <Edit3 className="w-3 h-3" />
                        Edit JSON
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={handleSaveJsonEdit}
                          disabled={actionLoading}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1"
                        >
                          <Save className="w-3 h-3" />
                          Save & Approve
                        </button>
                        <button
                          onClick={() => setIsEditingJson(false)}
                          className="px-2.5 py-1 bg-gray-150 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-lg transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>

                  {isEditingJson ? (
                    <div className="space-y-3">
                      {jsonError && (
                        <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs font-semibold text-rose-700 flex items-start gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                          <span>{jsonError}</span>
                        </div>
                      )}
                      <textarea
                        value={jsonEditText}
                        onChange={(e) => setJsonEditText(e.target.value)}
                        className="w-full h-[320px] font-mono text-xs border border-gray-250 rounded-xl p-4 focus:outline-none focus:border-indigo-600 bg-gray-50/50"
                      />
                    </div>
                  ) : (
                    <div className="space-y-4 text-xs">
                      {/* Summary */}
                      <div className="border-b border-gray-100 pb-3">
                        <span className="font-bold text-gray-500 block uppercase mb-1">Professional Summary</span>
                        <p className="text-gray-800 leading-relaxed font-semibold">{selectedStudent.generatedResume?.summary || "No summary generated."}</p>
                      </div>

                      {/* Skills */}
                      <div className="border-b border-gray-100 pb-3">
                        <span className="font-bold text-gray-500 block uppercase mb-1">Skills Categories</span>
                        <div className="space-y-1.5">
                          {selectedStudent.generatedResume?.skills?.map((s: any, idx: number) => (
                            <div key={idx}>
                              <strong className="text-gray-800">{s.category}:</strong> <span className="text-gray-600">{s.items.join(", ")}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Projects */}
                      <div className="border-b border-gray-100 pb-3">
                        <span className="font-bold text-gray-500 block uppercase mb-1">Projects</span>
                        <div className="space-y-3">
                          {selectedStudent.generatedResume?.projects?.map((p: any, idx: number) => (
                            <div key={idx} className="space-y-1">
                              <strong className="text-gray-800">{p.title} <span className="font-normal text-gray-500">({p.technologies})</span></strong>
                              <ul className="list-disc list-outside ml-4 text-gray-650 space-y-0.5">
                                {p.description.map((bullet: string, bIdx: number) => (
                                  <li key={bIdx}>{bullet}</li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Achievements */}
                      <div className="border-b border-gray-100 pb-3">
                        <span className="font-bold text-gray-500 block uppercase mb-1">Achievements</span>
                        <ul className="list-disc list-outside ml-4 text-gray-650 space-y-0.5">
                          {selectedStudent.generatedResume?.achievements?.map((ach: string, idx: number) => (
                            <li key={idx}>{ach}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Certifications */}
                      <div>
                        <span className="font-bold text-gray-500 block uppercase mb-1">Certifications</span>
                        <ul className="list-disc list-outside ml-4 text-gray-650 space-y-0.5">
                          {selectedStudent.generatedResume?.certifications?.map((c: string, idx: number) => (
                            <li key={idx}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>

                {/* Questionnaire responses panel */}
                <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-6">
                  <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2 border-b border-gray-100 pb-3">
                    <Eye className="w-4 h-4 text-indigo-600" />
                    Student Profile Details
                  </h3>
                  
                  {/* Projects */}
                  <div className="space-y-3">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Verified Projects ({selectedStudent.projects?.length || 0})</span>
                    {selectedStudent.projects && selectedStudent.projects.length > 0 ? (
                      <div className="space-y-3">
                        {selectedStudent.projects.map((proj, i) => (
                          <div key={i} className="p-3 bg-gray-50 border border-gray-200 rounded-xl space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-sm font-bold text-gray-800">{proj.name}</span>
                              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">{proj.category}</span>
                            </div>
                            <p className="text-xs text-gray-600 leading-relaxed"><span className="font-bold">Problem:</span> {proj.problem}</p>
                            <p className="text-xs text-gray-600 leading-relaxed"><span className="font-bold">Features:</span> {proj.features?.join(", ")}</p>
                            <p className="text-xs text-gray-600 leading-relaxed"><span className="font-bold">Challenge:</span> {proj.challenge?.problem} - <span className="italic">Solution:</span> {proj.challenge?.solution}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 italic">No projects listed.</p>
                    )}
                  </div>

                  {/* Hackathons */}
                  <div className="space-y-3 border-t border-gray-100 pt-4">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Hackathons ({selectedStudent.hackathons?.length || 0})</span>
                    {selectedStudent.hackathons && selectedStudent.hackathons.length > 0 ? (
                      <div className="space-y-2">
                        {selectedStudent.hackathons.map((hack, i) => (
                          <div key={i} className="p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs space-y-1">
                            <div className="font-bold text-gray-800">{hack.name} by {hack.organizer}</div>
                            <div><span className="font-bold">Contribution:</span> {hack.contribution}</div>
                            <div><span className="font-bold">Result:</span> {hack.result} {hack.award && `(Award: ${hack.award})`}</div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 italic">No hackathons listed.</p>
                    )}
                  </div>

                  {/* Certifications */}
                  <div className="space-y-3 border-t border-gray-100 pt-4">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Certifications ({selectedStudent.certifications?.length || 0})</span>
                    {selectedStudent.certifications && selectedStudent.certifications.length > 0 ? (
                      <ul className="list-disc list-inside text-xs text-gray-700 space-y-1">
                        {selectedStudent.certifications.map((c, i) => (
                          <li key={i}><span className="font-bold">{c.name}</span> by {c.provider}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-gray-400 italic">No certifications listed.</p>
                    )}
                  </div>

                  {/* Version History */}
                  {selectedStudent.versions && selectedStudent.versions.length > 0 && (
                    <div className="space-y-3 border-t border-gray-100 pt-4">
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Version History</span>
                      <div className="space-y-2">
                        {selectedStudent.versions.map((ver, idx) => (
                          <div key={idx} className="p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs flex justify-between items-center">
                            <div>
                              <span className="font-bold text-indigo-600">v{ver.versionNumber}</span>
                              <span className="text-[10px] text-gray-400 ml-2">{new Date(ver.timestamp).toLocaleString()}</span>
                              <p className="text-[10px] text-gray-500 italic mt-0.5">{ver.changeLog}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 p-12">
                <FileText className="w-16 h-16 text-gray-300 mb-2" />
                <p className="font-serif font-bold text-lg text-gray-600">No Student Selected</p>
                <p className="text-xs text-gray-450 mt-1 max-w-xs">Select a student from the sidebar list to inspect details and approve payments.</p>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
