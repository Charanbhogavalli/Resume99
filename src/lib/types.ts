export interface ProjectData {
  name: string;
  category: "Web App" | "Mobile App" | "AI Project" | "College Project" | "Automation Project" | "Other";
  problem: string;
  targetUsers: string;
  description: string;
  techStack: {
    frontend?: string;
    backend?: string;
    database?: string;
    auth?: string;
    apis?: string;
    ai?: string;
    cloud?: string;
  };
  urls: {
    github?: string;
    live?: string;
    video?: string;
    presentation?: string;
  };
  team: {
    isTeam: boolean;
    size?: number;
    role?: string;
  };
  features: string[];
  challenge: {
    problem: string;
    solution: string;
  };
  status: "Completed" | "Ongoing";
  improvements?: string;
}

export interface HackathonData {
  name: string;
  organizer: string;
  problem: string;
  technologies: string;
  teamSize: number;
  contribution: string;
  result: string;
  award?: string;
  certificateUrl?: string;
}

export interface EventData {
  type: "Workshop" | "Seminar" | "Webinar" | "Bootcamp" | "Technical Fest";
  name: string;
  organizer: string;
  certificateUrl?: string;
  learnings: string;
}

export interface CertificationData {
  name: string;
  provider: string;
  certificateUrl?: string;
}

export interface CodingProfileData {
  platform: string;
  profileUrl: string;
  problemsSolved: number;
  rating?: string;
  contestParticipation: string;
}

export interface LeadershipData {
  role: string;
  organization: string;
  responsibilities: string;
  achievements?: string;
}

export interface StructuredResume {
  skills: Array<{ category: string; items: string[] }>;
  projects: Array<{ title: string; technologies: string; description: string[] }>;
  achievements: string[];
  certifications: string[];
  summary: string;
}

export interface ResumeVersion {
  versionNumber: number;
  latexCode: string;
  generatedResume: StructuredResume;
  pdfUrl: string;
  timestamp: string;
  changeLog: string;
}

export interface StudentDoc {
  studentId: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  education: {
    college: string;
    degree: string;
    branch: string;
    year: string;
    cgpa?: string;
    graduationYear: string;
  };
  profiles: {
    linkedin?: string;
    github?: string;
    portfolio?: string;
    leetcode?: string;
    hackerrank?: string;
    codechef?: string;
    geeksforgeeks?: string;
  };
  projects: ProjectData[];
  hackathons: HackathonData[];
  events: EventData[];
  certifications: CertificationData[];
  codingProfiles: CodingProfileData[];
  leadership: LeadershipData[];
  skills: {
    languages: string[];
    technologies: string[];
    tools: string[];
  };
  
  paymentStatus: "unpaid" | "pending" | "approved" | "rejected";
  paymentScreenshotUrl?: string;
  resumeStatus: "draft" | "generated" | "delivered";
  
  // Active resume generation outputs
  generatedResume?: StructuredResume;
  latexCode?: string;
  pdfUrl?: string;
  
  // Validation Report
  validationReport?: {
    educationScore: number;
    projectsScore: number;
    skillsScore: number;
    achievementsScore: number;
    overallScore: number;
    warnings: string[];
  };

  currentVersion: number;
  versions?: ResumeVersion[];
  
  createdAt: string;
  updatedAt: string;
}
