"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, 
  ArrowRight, 
  Check, 
  BookOpen, 
  Code, 
  FolderGit2, 
  Award, 
  HeartHandshake, 
  GraduationCap, 
  ChevronRight,
  Sparkles,
  FileText,
  Plus,
  Trash2,
  AlertTriangle,
  User,
  Info,
  ExternalLink
} from "lucide-react";
import Link from "next/link";
import { ProjectData, HackathonData, EventData, CertificationData, CodingProfileData, LeadershipData } from "@/lib/types";

// Dynamic regex URL validator
const isValidUrl = (url: string) => {
  if (!url) return true; // empty optional urls are handled separately
  try {
    new URL(url.startsWith("http") ? url : "https://" + url);
    return true;
  } catch (_) {
    return false;
  }
};

const branchOptions = ["CSE", "ECE", "EEE", "Mechanical", "Civil", "Other"];
const yearOptions = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

const languagePresets = ["Python", "Java", "C++", "C", "JavaScript", "TypeScript", "SQL", "HTML/CSS", "Go", "Rust"];
const techPresets = ["React", "Next.js", "Node.js", "Express", "Flask", "Django", "Tailwind CSS", "MongoDB", "MySQL", "PostgreSQL", "Docker", "Git", "AWS", "Firebase"];
const toolPresets = ["VS Code", "Postman", "GitHub", "Figma", "Docker Desktop", "Vercel", "Netlify", "Overleaf"];

// Slide animation variants
const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 100 : -100,
    opacity: 0
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.25, ease: "easeInOut" as const }
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 100 : -100,
    opacity: 0,
    transition: { duration: 0.2, ease: "easeInOut" as const }
  })
};

export default function BuildPage() {
  const router = useRouter();
  const [step, setStep] = useState(0); // Step 0 is Intro page
  const [direction, setDirection] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");

  // Master Structured State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    education: {
      college: "",
      degree: "Bachelor of Technology",
      branch: "",
      year: "",
      cgpa: "",
      graduationYear: ""
    },
    profiles: {
      linkedin: "",
      github: "",
      portfolio: "",
      leetcode: "",
      hackerrank: "",
      codechef: "",
      geeksforgeeks: ""
    },
    projects: [] as ProjectData[],
    hackathons: [] as HackathonData[],
    events: [] as EventData[],
    certifications: [] as CertificationData[],
    codingProfiles: [] as CodingProfileData[],
    leadership: [] as LeadershipData[],
    skills: {
      languages: [] as string[],
      technologies: [] as string[],
      tools: [] as string[]
    }
  });

  // Simple prompt states for loops
  const [hasProfiles, setHasProfiles] = useState<Record<string, boolean>>({
    linkedin: false,
    github: false,
    portfolio: false,
    leetcode: false,
    hackerrank: false,
    codechef: false,
    geeksforgeeks: false
  });

  const [hasProjects, setHasProjects] = useState<string>("no");
  const [hasHackathons, setHasHackathons] = useState<string>("no");
  const [hasEvents, setHasEvents] = useState<string>("no");
  const [hasCerts, setHasCerts] = useState<string>("no");
  const [hasCodingPr, setHasCodingPr] = useState<string>("no");
  const [hasLead, setHasLead] = useState<string>("no");

  // Temp form collectors for nested list entries
  const [tempProject, setTempProject] = useState<Partial<ProjectData>>({
    name: "",
    category: "Web App",
    problem: "",
    targetUsers: "",
    description: "",
    techStack: { frontend: "", backend: "", database: "", auth: "", apis: "", ai: "", cloud: "" },
    urls: { github: "", live: "", video: "", presentation: "" },
    team: { isTeam: false, size: 1, role: "" },
    features: ["", "", ""],
    challenge: { problem: "", solution: "" },
    status: "Completed",
    improvements: ""
  });

  const [tempHackathon, setTempHackathon] = useState<Partial<HackathonData>>({
    name: "",
    organizer: "",
    problem: "",
    technologies: "",
    teamSize: 1,
    contribution: "",
    result: "",
    award: "",
    certificateUrl: ""
  });

  const [tempEvent, setTempEvent] = useState<Partial<EventData>>({
    type: "Workshop",
    name: "",
    organizer: "",
    certificateUrl: "",
    learnings: ""
  });

  const [tempCert, setTempCert] = useState<Partial<CertificationData>>({
    name: "",
    provider: "",
    certificateUrl: ""
  });

  const [tempCodingPr, setTempCodingPr] = useState<Partial<CodingProfileData>>({
    platform: "LeetCode",
    profileUrl: "",
    problemsSolved: 0,
    rating: "",
    contestParticipation: ""
  });

  const [tempLead, setTempLead] = useState<Partial<LeadershipData>>({
    role: "",
    organization: "",
    responsibilities: "",
    achievements: ""
  });

  // Client Validation Errors
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  // Navigation Logic
  const nextStep = () => {
    // Basic validation of fields before advancing
    const errors: string[] = [];
    if (step === 1) {
      if (!formData.name.trim()) errors.push("Full Name is required.");
      if (!formData.email.trim() || !formData.email.includes("@")) errors.push("Valid Email is required.");
      if (!formData.phone.trim()) errors.push("Phone Number is required.");
    } else if (step === 2) {
      const edu = formData.education;
      if (!edu.college.trim()) errors.push("College name is required.");
      if (!edu.branch) errors.push("Please select your branch.");
      if (!edu.year) errors.push("Please select your year.");
      if (!edu.graduationYear.trim()) errors.push("Graduation year is required.");
    } else if (step === 3) {
      if (hasProfiles.linkedin && !formData.profiles.linkedin.trim()) errors.push("Please enter LinkedIn URL or disable it.");
      if (hasProfiles.linkedin && !isValidUrl(formData.profiles.linkedin)) errors.push("Invalid LinkedIn URL format.");
      if (hasProfiles.github && !formData.profiles.github.trim()) errors.push("Please enter GitHub URL or disable it.");
      if (hasProfiles.github && !isValidUrl(formData.profiles.github)) errors.push("Invalid GitHub URL format.");
      
      Object.entries(formData.profiles).forEach(([plat, val]) => {
        if (plat !== "linkedin" && plat !== "github" && hasProfiles[plat] && val) {
          if (!isValidUrl(val)) errors.push(`Invalid URL format for ${plat}.`);
        }
      });
    }

    if (errors.length > 0) {
      alert(errors.join("\n"));
      return;
    }

    setDirection(1);
    setStep(step + 1);
  };

  const prevStep = () => {
    setDirection(-1);
    setStep(step - 1);
  };

  // List adding helpers
  const addProject = () => {
    if (!tempProject.name?.trim() || !tempProject.problem?.trim()) {
      alert("Please enter the Project Name and the Problem statement.");
      return;
    }
    setFormData(prev => ({
      ...prev,
      projects: [...prev.projects, tempProject as ProjectData]
    }));
    // reset
    setTempProject({
      name: "",
      category: "Web App",
      problem: "",
      targetUsers: "",
      description: "",
      techStack: { frontend: "", backend: "", database: "", auth: "", apis: "", ai: "", cloud: "" },
      urls: { github: "", live: "", video: "", presentation: "" },
      team: { isTeam: false, size: 1, role: "" },
      features: ["", "", ""],
      challenge: { problem: "", solution: "" },
      status: "Completed",
      improvements: ""
    });
  };

  const removeProject = (index: number) => {
    setFormData(prev => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index)
    }));
  };

  const addHackathon = () => {
    if (!tempHackathon.name?.trim() || !tempHackathon.contribution?.trim()) {
      alert("Please fill in Hackathon Name and Your Contribution.");
      return;
    }
    setFormData(prev => ({
      ...prev,
      hackathons: [...prev.hackathons, tempHackathon as HackathonData]
    }));
    setTempHackathon({
      name: "",
      organizer: "",
      problem: "",
      technologies: "",
      teamSize: 1,
      contribution: "",
      result: "",
      award: "",
      certificateUrl: ""
    });
  };

  const addEvent = () => {
    if (!tempEvent.name?.trim() || !tempEvent.learnings?.trim()) {
      alert("Please fill in Event Name and Key Learnings.");
      return;
    }
    setFormData(prev => ({
      ...prev,
      events: [...prev.events, tempEvent as EventData]
    }));
    setTempEvent({
      type: "Workshop",
      name: "",
      organizer: "",
      certificateUrl: "",
      learnings: ""
    });
  };

  const addCert = () => {
    if (!tempCert.name?.trim() || !tempCert.provider?.trim()) {
      alert("Please fill in Certificate Name and Provider.");
      return;
    }
    setFormData(prev => ({
      ...prev,
      certifications: [...prev.certifications, tempCert as CertificationData]
    }));
    setTempCert({
      name: "",
      provider: "",
      certificateUrl: ""
    });
  };

  const addCodingPr = () => {
    if (!tempCodingPr.profileUrl?.trim() || isNaN(Number(tempCodingPr.problemsSolved))) {
      alert("Please enter a profile URL and valid problems solved count.");
      return;
    }
    setFormData(prev => ({
      ...prev,
      codingProfiles: [...prev.codingProfiles, tempCodingPr as CodingProfileData]
    }));
    setTempCodingPr({
      platform: "LeetCode",
      profileUrl: "",
      problemsSolved: 0,
      rating: "",
      contestParticipation: ""
    });
  };

  const addLead = () => {
    if (!tempLead.role?.trim() || !tempLead.responsibilities?.trim()) {
      alert("Please enter Role and Responsibilities.");
      return;
    }
    setFormData(prev => ({
      ...prev,
      leadership: [...prev.leadership, tempLead as LeadershipData]
    }));
    setTempLead({
      role: "",
      organization: "",
      responsibilities: "",
      achievements: ""
    });
  };

  // Multi-select helpers for Step 10
  const toggleSkill = (category: "languages" | "technologies" | "tools", item: string) => {
    setFormData(prev => {
      const currentList = prev.skills[category] || [];
      const updatedList = currentList.includes(item)
        ? currentList.filter(x => x !== item)
        : [...currentList, item];
      return {
        ...prev,
        skills: {
          ...prev.skills,
          [category]: updatedList
        }
      };
    });
  };

  // Validation report scoring (client-side matching)
  const calculateReport = () => {
    const warnings: string[] = [];
    
    let educationScore = 0;
    const edu = formData.education;
    if (edu.college && edu.degree && edu.branch && edu.year && edu.graduationYear) {
      educationScore = 100;
    } else {
      educationScore = 50;
      warnings.push("Education details are incomplete.");
    }
    
    let projectsScore = 0;
    if (formData.projects.length >= 2) {
      projectsScore = 100;
    } else if (formData.projects.length === 1) {
      projectsScore = 70;
      warnings.push("Consider adding a second project to strengthen your technical profile.");
    } else {
      projectsScore = 0;
      warnings.push("No projects listed. Adding at least one technical project is highly recommended.");
    }
    
    let skillsScore = 0;
    const lCount = formData.skills.languages.length;
    const tCount = formData.skills.technologies.length;
    const tlCount = formData.skills.tools.length;
    if (lCount > 0 && tCount > 0) {
      skillsScore = 100;
    } else {
      skillsScore = Math.min(100, (lCount + tCount + tlCount) * 15);
      warnings.push("Add more technical skills to pass automated screenings.");
    }
    
    const actCount = formData.hackathons.length + formData.events.length + formData.certifications.length + formData.codingProfiles.length + formData.leadership.length;
    let achievementsScore = 0;
    if (actCount >= 3) {
      achievementsScore = 100;
    } else if (actCount > 0) {
      achievementsScore = Math.min(100, 50 + (actCount * 15));
      warnings.push("Add more certifications, hackathons, or leadership activities.");
    } else {
      achievementsScore = 30;
      warnings.push("No extracurricular achievements, hackathons, or leadership roles listed.");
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
  };

  const report = calculateReport();

  // Submit flow
  const handleSubmit = async () => {
    setLoading(true);
    setLoadingMessage("Analyzing responses and applying STAR methodology...");

    try {
      const response = await fetch("/api/resume/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error("Failed to generate resume details.");
      }

      const result = await response.json();
      setLoadingMessage("Compiling LaTeX template and saving document...");

      router.push(`/resume/${result.studentId}`);
    } catch (err: any) {
      console.error(err);
      alert(err.message || "An unexpected error occurred.");
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 bg-[#FAF9F6] text-[#111111] flex flex-col justify-center items-center p-4 md:p-8 min-h-screen">
      
      {/* Brand Header */}
      <div className="absolute top-6 left-6 flex items-center gap-1.5 font-serif text-lg font-bold tracking-tight text-indigo-600">
        <FileText className="w-5 h-5" />
        <span>Resume99</span>
      </div>

      <div className="max-w-2xl w-full">
        {/* Progress Bar */}
        {step > 0 && (
          <div className="mb-6 space-y-1.5">
            <div className="flex justify-between items-center text-xs font-bold text-gray-400 uppercase tracking-wider">
              <span>Progress</span>
              <span>Step {step} of 11</span>
            </div>
            <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${(step / 11) * 100}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Loading overlay */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center shadow-lg space-y-6 flex flex-col items-center justify-center min-h-[400px]">
            <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
            <div className="space-y-2">
              <h3 className="font-bold text-xl font-serif">Building Your Resume</h3>
              <p className="text-sm text-gray-500 max-w-sm">{loadingMessage}</p>
            </div>
          </div>
        ) : (
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="bg-white rounded-2xl border border-gray-250 p-6 md:p-8 shadow-sm space-y-6 min-h-[400px] flex flex-col justify-between"
            >
              
              {/* STEP 0: WELCOME INTRO */}
              {step === 0 && (
                <div className="space-y-6 flex-1 flex flex-col justify-center text-center">
                  <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                    <Sparkles className="w-6 h-6 animate-pulse" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-3xl font-bold font-serif leading-tight">Start Your Resume Interview</h2>
                    <p className="text-sm text-[#666666] leading-relaxed max-w-md mx-auto">
                      Resume99 isn't a generic template builder. We will guide you through a screen-by-screen technical interview, formatting your answers into professional STAR bullets automatically.
                    </p>
                  </div>
                  <button
                    onClick={() => { setDirection(1); setStep(1); }}
                    className="self-center font-bold px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 text-sm transform hover:-translate-y-0.5"
                  >
                    <span>Begin Interview</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="border-t border-gray-150 pt-5 mt-2 max-w-sm mx-auto">
                    <p className="text-xs text-gray-500 font-semibold mb-2">Prefer to build via a direct phone call/WhatsApp?</p>
                    <a 
                      href="https://wa.me/917981517197?text=Hi%2C%20I%20want%20to%20build%20my%20resume%20directly%20over%20a%20call%20with%20an%2520expert."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-xl transition-all shadow-sm border border-emerald-100"
                    >
                      <svg className="w-4 h-4 fill-current text-emerald-600" viewBox="0 0 24 24">
                        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.73-1.45L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.97-1.861-1.867-4.335-2.894-6.97-2.895-5.437 0-9.87 4.373-9.875 9.804-.002 1.778.475 3.514 1.385 5.027L1.936 21.8l6.195-1.613c1.556.848 3.084 1.285 4.516 1.285zm11.367-7.632c-.301-.15-1.781-.879-2.056-.979-.275-.1-.475-.15-.675.15-.2.3-.775.979-.95 1.179-.175.2-.35.225-.65.075-.3-.15-1.265-.467-2.41-1.485-.89-.797-1.49-1.78-1.665-2.08-.175-.3-.018-.462.13-.61.135-.133.3-.35.45-.525.15-.175.2-.3.3-.5s.05-.375-.025-.525C10.1 7.21 9.5 5.74 9.25 5.14c-.244-.589-.493-.51-.675-.52-.172-.007-.368-.012-.563-.012-.196 0-.513.073-.781.362-.268.29-1.024 1.001-1.024 2.441 0 1.44 1.049 2.829 1.195 3.029.146.2 2.064 3.151 5.001 4.426.698.303 1.243.484 1.668.618.701.223 1.34.192 1.844.117.562-.083 1.781-.728 2.031-1.43.25-.701.25-1.301.175-1.43-.075-.129-.275-.204-.575-.354z"/>
                      </svg>
                      Connect on WhatsApp
                    </a>
                  </div>
                </div>
              )}

              {/* STEP 1: PERSONAL DETAILS */}
              {step === 1 && (
                <div className="space-y-5 flex-1">
                  <div className="space-y-1.5">
                    <h3 className="text-2xl font-bold font-serif">Personal Details</h3>
                    <p className="text-xs text-gray-500">Let's collect your contact information.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Full Name</label>
                      <input
                        type="text"
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:border-indigo-600 focus:outline-none bg-gray-50/50 text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Email Address</label>
                      <input
                        type="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:border-indigo-600 focus:outline-none bg-gray-50/50 text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Phone Number</label>
                      <input
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={formData.phone}
                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:border-indigo-600 focus:outline-none bg-gray-50/50 text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Current City</label>
                      <input
                        type="text"
                        placeholder="Hyderabad, India"
                        value={formData.city}
                        onChange={e => setFormData({ ...formData, city: e.target.value })}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:border-indigo-600 focus:outline-none bg-gray-50/50 text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: EDUCATION */}
              {step === 2 && (
                <div className="space-y-5 flex-1">
                  <div className="space-y-1.5">
                    <h3 className="text-2xl font-bold font-serif">Education</h3>
                    <p className="text-xs text-gray-500">Provide details about your current academic standing.</p>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">College Name</label>
                      <input
                        type="text"
                        placeholder="IIT Hyderabad"
                        value={formData.education.college}
                        onChange={e => setFormData({ 
                          ...formData, 
                          education: { ...formData.education, college: e.target.value } 
                        })}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:border-indigo-600 focus:outline-none bg-gray-50/50 text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Degree</label>
                        <input
                          type="text"
                          placeholder="Bachelor of Technology"
                          value={formData.education.degree}
                          onChange={e => setFormData({ 
                            ...formData, 
                            education: { ...formData.education, degree: e.target.value } 
                          })}
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:border-indigo-600 focus:outline-none bg-gray-50/50 text-sm"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Branch</label>
                        <select
                          value={formData.education.branch}
                          onChange={e => setFormData({ 
                            ...formData, 
                            education: { ...formData.education, branch: e.target.value } 
                          })}
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:border-indigo-600 focus:outline-none bg-gray-50/50 text-sm"
                        >
                          <option value="">Select Branch</option>
                          {branchOptions.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Current Year</label>
                        <select
                          value={formData.education.year}
                          onChange={e => setFormData({ 
                            ...formData, 
                            education: { ...formData.education, year: e.target.value } 
                          })}
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:border-indigo-600 focus:outline-none bg-gray-50/50 text-sm"
                        >
                          <option value="">Select Year</option>
                          {yearOptions.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">CGPA / Percentage (Optional)</label>
                        <input
                          type="text"
                          placeholder="e.g. 8.9 / 10"
                          value={formData.education.cgpa}
                          onChange={e => setFormData({ 
                            ...formData, 
                            education: { ...formData.education, cgpa: e.target.value } 
                          })}
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:border-indigo-600 focus:outline-none bg-gray-50/50 text-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Expected Graduation date</label>
                      <input
                        type="text"
                        placeholder="e.g. May 2028"
                        value={formData.education.graduationYear}
                        onChange={e => setFormData({ 
                          ...formData, 
                          education: { ...formData.education, graduationYear: e.target.value } 
                        })}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:border-indigo-600 focus:outline-none bg-gray-50/50 text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: ONLINE PROFILES */}
              {step === 3 && (
                <div className="space-y-5 flex-1 overflow-y-auto max-h-[60vh] pr-1.5">
                  <div className="space-y-1.5">
                    <h3 className="text-2xl font-bold font-serif">Online Profiles</h3>
                    <p className="text-xs text-gray-500">Provide links to your professional profiles and coding sites.</p>
                  </div>

                  <div className="space-y-4">
                    {/* LinkedIn */}
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={hasProfiles.linkedin}
                          onChange={e => setHasProfiles({ ...hasProfiles, linkedin: e.target.checked })}
                          className="rounded text-indigo-600 focus:ring-indigo-500"
                        />
                        <span className="text-sm font-semibold text-gray-700">Do you have a LinkedIn profile?</span>
                      </label>
                      {hasProfiles.linkedin && (
                        <input
                          type="text"
                          placeholder="https://linkedin.com/in/username"
                          value={formData.profiles.linkedin}
                          onChange={e => setFormData({ 
                            ...formData, 
                            profiles: { ...formData.profiles, linkedin: e.target.value } 
                          })}
                          className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:border-indigo-600 focus:outline-none bg-gray-50/50 text-xs"
                        />
                      )}
                    </div>

                    {/* GitHub */}
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={hasProfiles.github}
                          onChange={e => setHasProfiles({ ...hasProfiles, github: e.target.checked })}
                          className="rounded text-indigo-600 focus:ring-indigo-500"
                        />
                        <span className="text-sm font-semibold text-gray-700">Do you have a GitHub profile?</span>
                      </label>
                      {hasProfiles.github && (
                        <input
                          type="text"
                          placeholder="https://github.com/username"
                          value={formData.profiles.github}
                          onChange={e => setFormData({ 
                            ...formData, 
                            profiles: { ...formData.profiles, github: e.target.value } 
                          })}
                          className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:border-indigo-600 focus:outline-none bg-gray-50/50 text-xs"
                        />
                      )}
                    </div>

                    {/* Other Platforms */}
                    <div className="border-t border-gray-100 pt-3 space-y-3">
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Additional Portals</span>
                      
                      {["portfolio", "leetcode", "hackerrank", "codechef", "geeksforgeeks"].map(p => (
                        <div key={p} className="space-y-2">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={hasProfiles[p]}
                              onChange={e => setHasProfiles({ ...hasProfiles, [p]: e.target.checked })}
                              className="rounded text-indigo-600 focus:ring-indigo-500"
                            />
                            <span className="text-xs font-semibold text-gray-700 capitalize">{p}</span>
                          </label>
                          {hasProfiles[p] && (
                            <input
                              type="text"
                              placeholder={`https://${p}.com/profile`}
                              value={formData.profiles[p as keyof typeof formData.profiles]}
                              onChange={e => setFormData({ 
                                ...formData, 
                                profiles: { ...formData.profiles, [p]: e.target.value } 
                              })}
                              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:border-indigo-600 focus:outline-none bg-gray-50/50 text-xs"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4: PROJECT DISCOVERY */}
              {step === 4 && (
                <div className="space-y-5 flex-1 overflow-y-auto max-h-[65vh] pr-1.5">
                  <div className="space-y-1.5">
                    <h3 className="text-2xl font-bold font-serif">Project Discovery</h3>
                    <p className="text-xs text-gray-500">ATS resumes are built on solid projects. Share yours here.</p>
                  </div>

                  <div className="space-y-4">
                    {/* List of current projects */}
                    {formData.projects.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Added Projects ({formData.projects.length})</span>
                        <div className="space-y-2">
                          {formData.projects.map((proj, idx) => (
                            <div key={idx} className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl flex items-center justify-between">
                              <div>
                                <span className="text-sm font-bold text-indigo-900">{proj.name}</span>
                                <span className="text-xs text-indigo-600 ml-2 bg-indigo-100/50 px-2 py-0.5 rounded-full">{proj.category}</span>
                              </div>
                              <button 
                                onClick={() => removeProject(idx)}
                                className="text-rose-500 hover:text-rose-700 p-1 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Checkbox trigger if they want to add */}
                    {formData.projects.length === 0 && (
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">Have you built any software projects?</label>
                        <div className="flex gap-4">
                          <label className="flex items-center gap-2 cursor-pointer text-sm">
                            <input 
                              type="radio" 
                              name="hasProjs" 
                              value="yes"
                              checked={hasProjects === "yes"}
                              onChange={() => setHasProjects("yes")}
                              className="text-indigo-600 focus:ring-indigo-500" 
                            />
                            Yes, I have
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer text-sm">
                            <input 
                              type="radio" 
                              name="hasProjs" 
                              value="no"
                              checked={hasProjects === "no"}
                              onChange={() => { setHasProjects("no"); setFormData({ ...formData, projects: [] }); }}
                              className="text-indigo-600 focus:ring-indigo-500" 
                            />
                            No projects
                          </label>
                        </div>
                      </div>
                    )}

                    {(hasProjects === "yes" || formData.projects.length > 0) && (
                      <div className="border border-gray-150 p-4 rounded-xl bg-gray-50/50 space-y-4 mt-2">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Add New Project Detail</span>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Project Name</label>
                            <input
                              type="text"
                              placeholder="e.g. BunkBuddy"
                              value={tempProject.name}
                              onChange={e => setTempProject({ ...tempProject, name: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:border-indigo-600"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Category</label>
                            <select
                              value={tempProject.category}
                              onChange={e => setTempProject({ ...tempProject, category: e.target.value as any })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:border-indigo-600"
                            >
                              <option value="Web App">Web App</option>
                              <option value="Mobile App">Mobile App</option>
                              <option value="AI Project">AI Project</option>
                              <option value="College Project">College Project</option>
                              <option value="Automation Project">Automation Project</option>
                              <option value="Other">Other</option>
                            </select>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Problem Statement (Why build it?)</label>
                          <input
                            type="text"
                            placeholder="What problem does this project solve?"
                            value={tempProject.problem}
                            onChange={e => setTempProject({ ...tempProject, problem: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Target Users</label>
                            <input
                              type="text"
                              placeholder="Who is this built for? (e.g. students)"
                              value={tempProject.targetUsers}
                              onChange={e => setTempProject({ ...tempProject, targetUsers: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Brief Description</label>
                            <input
                              type="text"
                              placeholder="General summary of the app"
                              value={tempProject.description}
                              onChange={e => setTempProject({ ...tempProject, description: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white"
                            />
                          </div>
                        </div>

                        {/* Tech stack inputs */}
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Tech Stack</label>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                            <input
                              type="text"
                              placeholder="Frontend (e.g. React)"
                              value={tempProject.techStack?.frontend}
                              onChange={e => setTempProject({
                                ...tempProject,
                                techStack: { ...tempProject.techStack, frontend: e.target.value }
                              })}
                              className="px-2.5 py-1.5 border border-gray-200 rounded-lg text-[11px] bg-white"
                            />
                            <input
                              type="text"
                              placeholder="Backend (e.g. Node)"
                              value={tempProject.techStack?.backend}
                              onChange={e => setTempProject({
                                ...tempProject,
                                techStack: { ...tempProject.techStack, backend: e.target.value }
                              })}
                              className="px-2.5 py-1.5 border border-gray-200 rounded-lg text-[11px] bg-white"
                            />
                            <input
                              type="text"
                              placeholder="Database (e.g. MongoDB)"
                              value={tempProject.techStack?.database}
                              onChange={e => setTempProject({
                                ...tempProject,
                                techStack: { ...tempProject.techStack, database: e.target.value }
                              })}
                              className="px-2.5 py-1.5 border border-gray-200 rounded-lg text-[11px] bg-white"
                            />
                            <input
                              type="text"
                              placeholder="AI Tools (e.g. Gemini)"
                              value={tempProject.techStack?.ai}
                              onChange={e => setTempProject({
                                ...tempProject,
                                techStack: { ...tempProject.techStack, ai: e.target.value }
                              })}
                              className="px-2.5 py-1.5 border border-gray-200 rounded-lg text-[11px] bg-white"
                            />
                          </div>
                        </div>

                        {/* URLs */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="GitHub Repository URL"
                            value={tempProject.urls?.github}
                            onChange={e => setTempProject({
                              ...tempProject,
                              urls: { ...tempProject.urls, github: e.target.value }
                            })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white"
                          />
                          <input
                            type="text"
                            placeholder="Live Link (Deployment)"
                            value={tempProject.urls?.live}
                            onChange={e => setTempProject({
                              ...tempProject,
                              urls: { ...tempProject.urls, live: e.target.value }
                            })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white"
                          />
                        </div>

                        {/* Key Features (Array of 3) */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Key Features (Add 2-3 features)</label>
                          <div className="space-y-1.5">
                            {[0, 1, 2].map(idx => (
                              <input
                                key={idx}
                                type="text"
                                placeholder={`Feature ${idx + 1}`}
                                value={tempProject.features?.[idx] || ""}
                                onChange={e => {
                                  const list = [...(tempProject.features || [])];
                                  list[idx] = e.target.value;
                                  setTempProject({ ...tempProject, features: list });
                                }}
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white"
                              />
                            ))}
                          </div>
                        </div>

                        {/* Challenge & Solution */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Biggest Challenge Faced</label>
                            <input
                              type="text"
                              placeholder="e.g. API latency / CORS"
                              value={tempProject.challenge?.problem || ""}
                              onChange={e => setTempProject({
                                ...tempProject,
                                challenge: {
                                  problem: e.target.value,
                                  solution: tempProject.challenge?.solution || ""
                                }
                              })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">How was it Solved?</label>
                            <input
                              type="text"
                              placeholder="e.g. caching with Redis / proxy configuration"
                              value={tempProject.challenge?.solution || ""}
                              onChange={e => setTempProject({
                                ...tempProject,
                                challenge: {
                                  problem: tempProject.challenge?.problem || "",
                                  solution: e.target.value
                                }
                              })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white"
                            />
                          </div>
                        </div>

                        {/* Save Button */}
                        <button
                          onClick={addProject}
                          className="w-full py-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-1"
                        >
                          <Plus className="w-4 h-4" />
                          Save Project
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 5: HACKATHONS */}
              {step === 5 && (
                <div className="space-y-5 flex-1 overflow-y-auto max-h-[60vh] pr-1.5">
                  <div className="space-y-1.5">
                    <h3 className="text-2xl font-bold font-serif">Hackathons</h3>
                    <p className="text-xs text-gray-500">Did you participate in any coding hackathons?</p>
                  </div>

                  <div className="space-y-4">
                    {formData.hackathons.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Added Hackathons ({formData.hackathons.length})</span>
                        <div className="space-y-2">
                          {formData.hackathons.map((hack, idx) => (
                            <div key={idx} className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl flex items-center justify-between text-xs">
                              <div>
                                <span className="font-bold text-indigo-900">{hack.name}</span> • <span className="text-gray-500">{hack.organizer}</span>
                              </div>
                              <button 
                                onClick={() => setFormData(prev => ({ ...prev, hackathons: prev.hackathons.filter((_, i) => i !== idx) }))}
                                className="text-rose-500 hover:text-rose-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {formData.hackathons.length === 0 && (
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">Have you attended any hackathons?</label>
                        <div className="flex gap-4">
                          <button 
                            onClick={() => setHasHackathons("yes")}
                            className={`px-4 py-2 border rounded-xl text-xs font-semibold ${hasHackathons === "yes" ? "bg-indigo-600 text-white" : "bg-white text-gray-700"}`}
                          > Yes </button>
                          <button 
                            onClick={() => { setHasHackathons("no"); setFormData({ ...formData, hackathons: [] }); }}
                            className={`px-4 py-2 border rounded-xl text-xs font-semibold ${hasHackathons === "no" ? "bg-indigo-600 text-white" : "bg-white text-gray-700"}`}
                          > No </button>
                        </div>
                      </div>
                    )}

                    {(hasHackathons === "yes" || formData.hackathons.length > 0) && (
                      <div className="border border-gray-150 p-4 rounded-xl bg-gray-50/50 space-y-3">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Add Hackathon Entry</span>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="text"
                            placeholder="Hackathon Name (e.g. Smart India Hackathon)"
                            value={tempHackathon.name}
                            onChange={e => setTempHackathon({ ...tempHackathon, name: e.target.value })}
                            className="px-3 py-2 border rounded-lg text-xs bg-white"
                          />
                          <input
                            type="text"
                            placeholder="Organizer Name (e.g. AICTE)"
                            value={tempHackathon.organizer}
                            onChange={e => setTempHackathon({ ...tempHackathon, organizer: e.target.value })}
                            className="px-3 py-2 border rounded-lg text-xs bg-white"
                          />
                        </div>

                        <input
                          type="text"
                          placeholder="Your Contribution / Role"
                          value={tempHackathon.contribution}
                          onChange={e => setTempHackathon({ ...tempHackathon, contribution: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg text-xs bg-white"
                        />

                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="text"
                            placeholder="Result (e.g. Finalist / Winner)"
                            value={tempHackathon.result}
                            onChange={e => setTempHackathon({ ...tempHackathon, result: e.target.value })}
                            className="px-3 py-2 border rounded-lg text-xs bg-white"
                          />
                          <input
                            type="text"
                            placeholder="Certificate / Repo URL"
                            value={tempHackathon.certificateUrl}
                            onChange={e => setTempHackathon({ ...tempHackathon, certificateUrl: e.target.value })}
                            className="px-3 py-2 border rounded-lg text-xs bg-white"
                          />
                        </div>

                        <button
                          onClick={addHackathon}
                          className="w-full py-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 font-bold rounded-lg text-xs flex items-center justify-center gap-1"
                        >
                          <Plus className="w-4 h-4" /> Save Hackathon
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 6: EVENTS */}
              {step === 6 && (
                <div className="space-y-5 flex-1 overflow-y-auto max-h-[60vh] pr-1.5">
                  <div className="space-y-1.5">
                    <h3 className="text-2xl font-bold font-serif">Workshops & Bootcamps</h3>
                    <p className="text-xs text-gray-500">List any workshops, bootcamps, or technical events attended.</p>
                  </div>

                  <div className="space-y-4">
                    {formData.events.length > 0 && (
                      <div className="space-y-2">
                        <div className="space-y-2">
                          {formData.events.map((evt, idx) => (
                            <div key={idx} className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl flex items-center justify-between text-xs">
                              <div>
                                <span className="font-bold text-indigo-950 capitalize">{evt.type}: {evt.name}</span> • <span className="text-gray-500">{evt.organizer}</span>
                              </div>
                              <button 
                                onClick={() => setFormData(prev => ({ ...prev, events: prev.events.filter((_, i) => i !== idx) }))}
                                className="text-rose-500 hover:text-rose-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {formData.events.length === 0 && (
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">Have you attended any bootcamps or seminars?</label>
                        <div className="flex gap-4">
                          <button 
                            onClick={() => setHasEvents("yes")}
                            className={`px-4 py-2 border rounded-xl text-xs font-semibold ${hasEvents === "yes" ? "bg-indigo-600 text-white" : "bg-white text-gray-700"}`}
                          > Yes </button>
                          <button 
                            onClick={() => { setHasEvents("no"); setFormData({ ...formData, events: [] }); }}
                            className={`px-4 py-2 border rounded-xl text-xs font-semibold ${hasEvents === "no" ? "bg-indigo-600 text-white" : "bg-white text-gray-700"}`}
                          > No </button>
                        </div>
                      </div>
                    )}

                    {(hasEvents === "yes" || formData.events.length > 0) && (
                      <div className="border border-gray-150 p-4 rounded-xl bg-gray-50/50 space-y-3">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Add Technical Event Details</span>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <select
                            value={tempEvent.type}
                            onChange={e => setTempEvent({ ...tempEvent, type: e.target.value as any })}
                            className="px-3 py-2 border rounded-lg text-xs bg-white"
                          >
                            <option value="Workshop">Workshop</option>
                            <option value="Seminar">Seminar</option>
                            <option value="Webinar">Webinar</option>
                            <option value="Bootcamp">Bootcamp</option>
                            <option value="Technical Fest">Technical Fest</option>
                          </select>
                          <input
                            type="text"
                            placeholder="Event Title (e.g. AI/ML Bootcamp)"
                            value={tempEvent.name}
                            onChange={e => setTempEvent({ ...tempEvent, name: e.target.value })}
                            className="px-3 py-2 border rounded-lg text-xs bg-white"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="text"
                            placeholder="Organizer"
                            value={tempEvent.organizer}
                            onChange={e => setTempEvent({ ...tempEvent, organizer: e.target.value })}
                            className="px-3 py-2 border rounded-lg text-xs bg-white"
                          />
                          <input
                            type="text"
                            placeholder=" learnings summary"
                            value={tempEvent.learnings}
                            onChange={e => setTempEvent({ ...tempEvent, learnings: e.target.value })}
                            className="px-3 py-2 border rounded-lg text-xs bg-white"
                          />
                        </div>

                        <button
                          onClick={addEvent}
                          className="w-full py-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 font-bold rounded-lg text-xs flex items-center justify-center gap-1"
                        >
                          <Plus className="w-4 h-4" /> Save Event
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 7: CERTIFICATIONS */}
              {step === 7 && (
                <div className="space-y-5 flex-1 overflow-y-auto max-h-[60vh] pr-1.5">
                  <div className="space-y-1.5">
                    <h3 className="text-2xl font-bold font-serif">Certifications</h3>
                    <p className="text-xs text-gray-500">Provide details on professional certifications you hold.</p>
                  </div>

                  <div className="space-y-4">
                    {formData.certifications.length > 0 && (
                      <div className="space-y-2">
                        {formData.certifications.map((c, idx) => (
                          <div key={idx} className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl flex items-center justify-between text-xs">
                            <div>
                              <span className="font-bold text-indigo-900">{c.name}</span> • <span className="text-gray-500">{c.provider}</span>
                            </div>
                            <button 
                              onClick={() => setFormData(prev => ({ ...prev, certifications: prev.certifications.filter((_, i) => i !== idx) }))}
                              className="text-rose-500 hover:text-rose-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {formData.certifications.length === 0 && (
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">Do you have any technical certifications?</label>
                        <div className="flex gap-4">
                          <button 
                            onClick={() => setHasCerts("yes")}
                            className={`px-4 py-2 border rounded-xl text-xs font-semibold ${hasCerts === "yes" ? "bg-indigo-600 text-white" : "bg-white text-gray-700"}`}
                          > Yes </button>
                          <button 
                            onClick={() => { setHasCerts("no"); setFormData({ ...formData, certifications: [] }); }}
                            className={`px-4 py-2 border rounded-xl text-xs font-semibold ${hasCerts === "no" ? "bg-indigo-600 text-white" : "bg-white text-gray-700"}`}
                          > No </button>
                        </div>
                      </div>
                    )}

                    {(hasCerts === "yes" || formData.certifications.length > 0) && (
                      <div className="border border-gray-150 p-4 rounded-xl bg-gray-50/50 space-y-3">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Add Certification</span>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="text"
                            placeholder="Cert Name (e.g. AWS Cloud Practitioner)"
                            value={tempCert.name}
                            onChange={e => setTempCert({ ...tempCert, name: e.target.value })}
                            className="px-3 py-2 border rounded-lg text-xs bg-white"
                          />
                          <input
                            type="text"
                            placeholder="Provider (e.g. AWS)"
                            value={tempCert.provider}
                            onChange={e => setTempCert({ ...tempCert, provider: e.target.value })}
                            className="px-3 py-2 border rounded-lg text-xs bg-white"
                          />
                        </div>

                        <input
                          type="text"
                          placeholder="Certificate Verification URL"
                          value={tempCert.certificateUrl}
                          onChange={e => setTempCert({ ...tempCert, certificateUrl: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg text-xs bg-white"
                        />

                        <button
                          onClick={addCert}
                          className="w-full py-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 font-bold rounded-lg text-xs flex items-center justify-center gap-1"
                        >
                          <Plus className="w-4 h-4" /> Save Certificate
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 8: CODING PROFILES */}
              {step === 8 && (
                <div className="space-y-5 flex-1 overflow-y-auto max-h-[60vh] pr-1.5">
                  <div className="space-y-1.5">
                    <h3 className="text-2xl font-bold font-serif">Coding Platforms</h3>
                    <p className="text-xs text-gray-500">Showcase your problem-solving metrics (LeetCode, HackerRank, etc.).</p>
                  </div>

                  <div className="space-y-4">
                    {formData.codingProfiles.length > 0 && (
                      <div className="space-y-2">
                        {formData.codingProfiles.map((cp, idx) => (
                          <div key={idx} className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl flex items-center justify-between text-xs">
                            <div>
                              <span className="font-bold text-indigo-900">{cp.platform}</span> • <span className="text-gray-500">{cp.problemsSolved} problems solved</span>
                            </div>
                            <button 
                              onClick={() => setFormData(prev => ({ ...prev, codingProfiles: prev.codingProfiles.filter((_, i) => i !== idx) }))}
                              className="text-rose-500 hover:text-rose-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {formData.codingProfiles.length === 0 && (
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">Do you practice competitive coding?</label>
                        <div className="flex gap-4">
                          <button 
                            onClick={() => setHasCodingPr("yes")}
                            className={`px-4 py-2 border rounded-xl text-xs font-semibold ${hasCodingPr === "yes" ? "bg-indigo-600 text-white" : "bg-white text-gray-700"}`}
                          > Yes </button>
                          <button 
                            onClick={() => { setHasCodingPr("no"); setFormData({ ...formData, codingProfiles: [] }); }}
                            className={`px-4 py-2 border rounded-xl text-xs font-semibold ${hasCodingPr === "no" ? "bg-indigo-600 text-white" : "bg-white text-gray-700"}`}
                          > No </button>
                        </div>
                      </div>
                    )}

                    {(hasCodingPr === "yes" || formData.codingProfiles.length > 0) && (
                      <div className="border border-gray-150 p-4 rounded-xl bg-gray-50/50 space-y-3">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Add Coding Platform Entry</span>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <select
                            value={tempCodingPr.platform}
                            onChange={e => setTempCodingPr({ ...tempCodingPr, platform: e.target.value })}
                            className="px-3 py-2 border rounded-lg text-xs bg-white"
                          >
                            <option value="LeetCode">LeetCode</option>
                            <option value="HackerRank">HackerRank</option>
                            <option value="CodeChef">CodeChef</option>
                            <option value="GeeksforGeeks">GeeksforGeeks</option>
                          </select>
                          <input
                            type="text"
                            placeholder="Profile URL"
                            value={tempCodingPr.profileUrl}
                            onChange={e => setTempCodingPr({ ...tempCodingPr, profileUrl: e.target.value })}
                            className="px-3 py-2 border rounded-lg text-xs bg-white"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="number"
                            placeholder="Problems Solved (e.g. 150)"
                            value={tempCodingPr.problemsSolved || ""}
                            onChange={e => setTempCodingPr({ ...tempCodingPr, problemsSolved: parseInt(e.target.value) || 0 })}
                            className="px-3 py-2 border rounded-lg text-xs bg-white"
                          />
                          <input
                            type="text"
                            placeholder="Max Rating (Optional)"
                            value={tempCodingPr.rating}
                            onChange={e => setTempCodingPr({ ...tempCodingPr, rating: e.target.value })}
                            className="px-3 py-2 border rounded-lg text-xs bg-white"
                          />
                        </div>

                        <button
                          onClick={addCodingPr}
                          className="w-full py-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 font-bold rounded-lg text-xs flex items-center justify-center gap-1"
                        >
                          <Plus className="w-4 h-4" /> Save Profile Metrics
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 9: LEADERSHIP */}
              {step === 9 && (
                <div className="space-y-5 flex-1 overflow-y-auto max-h-[60vh] pr-1.5">
                  <div className="space-y-1.5">
                    <h3 className="text-2xl font-bold font-serif">Leadership & Clubs</h3>
                    <p className="text-xs text-gray-500">Provide details on leadership or volunteer activities.</p>
                  </div>

                  <div className="space-y-4">
                    {formData.leadership.length > 0 && (
                      <div className="space-y-2">
                        {formData.leadership.map((l, idx) => (
                          <div key={idx} className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl flex items-center justify-between text-xs">
                            <div>
                              <span className="font-bold text-indigo-900">{l.role}</span> • <span className="text-gray-500">{l.organization}</span>
                            </div>
                            <button 
                              onClick={() => setFormData(prev => ({ ...prev, leadership: prev.leadership.filter((_, i) => i !== idx) }))}
                              className="text-rose-500 hover:text-rose-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {formData.leadership.length === 0 && (
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">Have you held leadership positions or coordinate club activities?</label>
                        <div className="flex gap-4">
                          <button 
                            onClick={() => setHasLead("yes")}
                            className={`px-4 py-2 border rounded-xl text-xs font-semibold ${hasLead === "yes" ? "bg-indigo-600 text-white" : "bg-white text-gray-700"}`}
                          > Yes </button>
                          <button 
                            onClick={() => { setHasLead("no"); setFormData({ ...formData, leadership: [] }); }}
                            className={`px-4 py-2 border rounded-xl text-xs font-semibold ${hasLead === "no" ? "bg-indigo-600 text-white" : "bg-white text-gray-700"}`}
                          > No </button>
                        </div>
                      </div>
                    )}

                    {(hasLead === "yes" || formData.leadership.length > 0) && (
                      <div className="border border-gray-150 p-4 rounded-xl bg-gray-50/50 space-y-3">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Add Club or Leadership Role</span>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="text"
                            placeholder="Role (e.g. Club Secretary / Team Lead)"
                            value={tempLead.role}
                            onChange={e => setTempLead({ ...tempLead, role: e.target.value })}
                            className="px-3 py-2 border rounded-lg text-xs bg-white"
                          />
                          <input
                            type="text"
                            placeholder="Organization / Club (e.g. Coding Club)"
                            value={tempLead.organization}
                            onChange={e => setTempLead({ ...tempLead, organization: e.target.value })}
                            className="px-3 py-2 border rounded-lg text-xs bg-white"
                          />
                        </div>

                        <input
                          type="text"
                          placeholder="Responsibilities (What did you do?)"
                          value={tempLead.responsibilities}
                          onChange={e => setTempLead({ ...tempLead, responsibilities: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg text-xs bg-white"
                        />

                        <button
                          onClick={addLead}
                          className="w-full py-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 font-bold rounded-lg text-xs flex items-center justify-center gap-1"
                        >
                          <Plus className="w-4 h-4" /> Save Leadership Role
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 10: SKILLS */}
              {step === 10 && (
                <div className="space-y-5 flex-1 overflow-y-auto max-h-[60vh] pr-1.5">
                  <div className="space-y-1.5">
                    <h3 className="text-2xl font-bold font-serif">Skills Discovery</h3>
                    <p className="text-xs text-gray-500">Select the programming languages, libraries, and tools you have used.</p>
                  </div>

                  <div className="space-y-4">
                    {/* Programming Languages */}
                    <div className="space-y-2">
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Languages</span>
                      <div className="flex flex-wrap gap-1.5">
                        {languagePresets.map(skill => {
                          const isSelected = formData.skills.languages.includes(skill);
                          return (
                            <button
                              key={skill}
                              onClick={() => toggleSkill("languages", skill)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                                isSelected 
                                  ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" 
                                  : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                              }`}
                            >
                              {skill}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Technologies / Frameworks */}
                    <div className="space-y-2 border-t border-gray-100 pt-3">
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Technologies & Frameworks</span>
                      <div className="flex flex-wrap gap-1.5">
                        {techPresets.map(skill => {
                          const isSelected = formData.skills.technologies.includes(skill);
                          return (
                            <button
                              key={skill}
                              onClick={() => toggleSkill("technologies", skill)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                                isSelected 
                                  ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" 
                                  : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                              }`}
                            >
                              {skill}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Tools */}
                    <div className="space-y-2 border-t border-gray-100 pt-3">
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Developer Tools</span>
                      <div className="flex flex-wrap gap-1.5">
                        {toolPresets.map(skill => {
                          const isSelected = formData.skills.tools.includes(skill);
                          return (
                            <button
                              key={skill}
                              onClick={() => toggleSkill("tools", skill)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                                isSelected 
                                  ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" 
                                  : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                              }`}
                            >
                              {skill}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 11: VALIDATION & REVIEW */}
              {step === 11 && (
                <div className="space-y-5 flex-1 overflow-y-auto max-h-[60vh] pr-1.5">
                  <div className="space-y-1.5">
                    <h3 className="text-2xl font-bold font-serif">Resume Optimization Report</h3>
                    <p className="text-xs text-gray-500">Verify your details and review optimization confidence score before generating.</p>
                  </div>

                  <div className="space-y-4">
                    {/* Scores grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {[
                        { title: "Education", score: report.educationScore },
                        { title: "Projects", score: report.projectsScore },
                        { title: "Skills", score: report.skillsScore },
                        { title: "Achievements", score: report.achievementsScore }
                      ].map(sc => (
                        <div key={sc.title} className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-center">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">{sc.title}</span>
                          <span className="text-lg font-black text-gray-800">{sc.score}%</span>
                        </div>
                      ))}
                      
                      {/* Overall Score Card */}
                      <div className={`col-span-2 sm:col-span-1 p-3 border rounded-xl text-center flex flex-col justify-center ${
                        report.overallScore >= 85 
                          ? "bg-emerald-50 border-emerald-200 text-emerald-800" 
                          : "bg-amber-50 border-amber-200 text-amber-800"
                      }`}>
                        <span className="text-[10px] font-bold uppercase tracking-wider block mb-1">Overall</span>
                        <span className="text-xl font-black">{report.overallScore}%</span>
                      </div>
                    </div>

                    {/* Score Warnings / Recommendations */}
                    <div className="space-y-2.5">
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Suggestions & Verification</span>
                      
                      {report.overallScore < 85 && (
                        <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start gap-2.5 leading-relaxed">
                          <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold">Confidence score is below 85%:</span> We recommend going back to add more projects or achievements. A complete profile yields higher ATS optimization.
                          </div>
                        </div>
                      )}

                      {report.warnings.length > 0 ? (
                        <div className="space-y-1.5">
                          {report.warnings.map((warn, i) => (
                            <div key={i} className="flex items-center gap-2 text-xs font-semibold text-gray-600">
                              <Info className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                              <span>{warn}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-xs font-bold text-emerald-600">
                          <Check className="w-4 h-4" />
                          <span>All sections meet the 85% ATS optimized resume standards!</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* NAVIGATION BUTTONS PANEL */}
              <div className="flex justify-between items-center pt-6 border-t border-gray-100">
                {step > 0 ? (
                  <button
                    onClick={prevStep}
                    className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-900 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                ) : (
                  <Link 
                    href="/"
                    className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-900 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Cancel</span>
                  </Link>
                )}

                {step === 11 ? (
                  <button
                    onClick={handleSubmit}
                    className="font-bold px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md transition-all flex items-center gap-1.5 text-sm transform hover:-translate-y-0.5"
                  >
                    <span>Generate Resume</span>
                    <Sparkles className="w-4 h-4" />
                  </button>
                ) : step > 0 ? (
                  <button
                    onClick={nextStep}
                    className="font-bold px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow transition-transform hover:-translate-y-0.5 flex items-center gap-1 text-xs"
                  >
                    <span>Continue</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : null}
              </div>

            </motion.div>
          </AnimatePresence>
        )}
      </div>

    </div>
  );
}
