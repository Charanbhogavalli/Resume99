import React from "react";

interface Profile {
  platform: string;
  url: string;
}

interface ResumeData {
  name: string;
  email: string;
  phone: string;
  college: string;
  branch: string;
  year: string;
  profiles?: Profile[];
  skills: Array<{ category: string; items: string[] }>;
  projects: Array<{ title: string; technologies: string; description: string[] }>;
  achievements?: string[];
  certifications?: string[];
}

interface ResumePreviewProps {
  data?: ResumeData;
  isWatermarked?: boolean;
}

const defaultMockData: ResumeData = {
  name: "Jake Ryan",
  email: "jake@su.edu",
  phone: "123-456-7890",
  college: "Southwestern University",
  branch: "Computer Science",
  year: "3rd Year",
  profiles: [
    { platform: "LinkedIn", url: "https://linkedin.com/in/jake" },
    { platform: "GitHub", url: "https://github.com/jake" },
  ],
  skills: [
    { category: "Languages", items: ["Java", "Python", "C/C++", "SQL", "JavaScript", "HTML/CSS"] },
    { category: "Frameworks", items: ["React", "Node.js", "Flask", "FastAPI"] },
    { category: "Developer Tools", items: ["Git", "Docker", "VS Code", "PostgreSQL"] },
  ],
  projects: [
    {
      title: "Gitlytics",
      technologies: "Python, Flask, React, PostgreSQL, Docker",
      description: [
        "Developed a full-stack web application with Flask serving a REST API and React as the frontend.",
        "Implemented GitHub OAuth to retrieve user repository statistics and visualize collaboration trends.",
        "Used Celery and Redis to handle asynchronous data synchronization tasks in the background.",
      ],
    },
    {
      title: "Simple Paintball Plugin",
      technologies: "Java, Maven, Spigot API, Git",
      description: [
        "Developed and published a custom Minecraft server plugin, gaining 2K+ downloads and a 4.5-star review.",
        "Implemented continuous delivery and automated builds using GitHub actions.",
      ],
    },
  ],
  achievements: [
    "Participated in the university hackathon, collaborating in a team of three to build a healthcare chatbot.",
    "Active member of the College Coding Club, hosting peer review groups and workshops for 50+ students.",
  ],
  certifications: [
    "AWS Certified Cloud Practitioner (2025)",
    "HackerRank Problem Solving (Advanced) Certificate",
  ],
};

export default function ResumePreview({ data = defaultMockData, isWatermarked = false }: ResumePreviewProps) {
  // Map year of study to expected graduation date
  let graduationYear = "Graduation Year: TBD";
  const currentYear = new Date().getFullYear();
  if (data.year.includes("1st")) {
    graduationYear = `Expected Graduation: May ${currentYear + 3}`;
  } else if (data.year.includes("2nd")) {
    graduationYear = `Expected Graduation: May ${currentYear + 2}`;
  } else if (data.year.includes("3rd")) {
    graduationYear = `Expected Graduation: May ${currentYear + 1}`;
  } else if (data.year.includes("4th")) {
    graduationYear = `Expected Graduation: May ${currentYear}`;
  } else {
    graduationYear = data.year;
  }

  return (
    <div className="relative w-full overflow-hidden bg-white border border-gray-200 rounded-xl shadow-lg p-[5%] aspect-[1/1.414] select-none text-[#111111] text-[10px] md:text-[11px] font-sans">
      {/* Watermark overlay if unpaid preview */}
      {isWatermarked && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70 backdrop-blur-[2px] pointer-events-none">
          <div className="px-6 py-3 border-2 border-indigo-600 bg-white/95 rounded-lg shadow-xl transform -rotate-12 text-center">
            <span className="text-xl font-bold text-indigo-600 tracking-wider block">PREVIEW ONLY</span>
            <span className="text-xs text-gray-500 font-semibold mt-1 block">Pay ₹99 to Unlock PDF & Source</span>
          </div>
        </div>
      )}

      {/* Header section */}
      <div className="text-center mb-4">
        <h1 className="text-xl font-bold tracking-tight font-serif uppercase mb-1">{data.name}</h1>
        <div className="flex flex-wrap justify-center gap-x-2 gap-y-1 text-gray-600">
          <span>{data.phone}</span>
          <span>•</span>
          <a href={`mailto:${data.email}`} className="hover:underline text-indigo-600">{data.email}</a>
          {data.profiles && data.profiles.map((p, idx) => (
            <React.Fragment key={p.platform}>
              <span>•</span>
              <a href={p.url} target="_blank" rel="noreferrer" className="hover:underline text-indigo-600">
                {p.url.replace(/https?:\/\//, "")}
              </a>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Education section */}
      <div className="mb-4">
        <h2 className="text-sm font-bold tracking-wide uppercase border-b border-gray-300 pb-0.5 mb-2 font-serif">Education</h2>
        <div className="flex justify-between items-start font-semibold">
          <span>{data.college}</span>
          <span className="text-gray-500 font-normal">India</span>
        </div>
        <div className="flex justify-between items-start text-gray-600 mt-0.5">
          <span>Bachelor of Technology (Branch: {data.branch})</span>
          <span>{graduationYear}</span>
        </div>
      </div>

      {/* Technical Skills section */}
      {data.skills && data.skills.length > 0 && (
        <div className="mb-4">
          <h2 className="text-sm font-bold tracking-wide uppercase border-b border-gray-300 pb-0.5 mb-2 font-serif">Technical Skills</h2>
          <div className="flex flex-col gap-1">
            {data.skills.map((s, idx) => (
              <div key={idx} className="flex">
                <span className="font-bold min-w-[120px]">{s.category}:</span>
                <span className="text-gray-700 flex-1">{s.items.join(", ")}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Projects section */}
      {data.projects && data.projects.length > 0 && (
        <div className="mb-4">
          <h2 className="text-sm font-bold tracking-wide uppercase border-b border-gray-300 pb-0.5 mb-2 font-serif">Projects</h2>
          <div className="flex flex-col gap-3">
            {data.projects.map((p, idx) => (
              <div key={idx}>
                <div className="flex justify-between items-start font-semibold">
                  <span>{p.title} <span className="font-normal text-gray-500 font-sans">| {p.technologies}</span></span>
                  <span className="text-gray-500 font-normal">Project</span>
                </div>
                <ul className="list-disc list-outside ml-4 mt-1 text-gray-700 space-y-0.5">
                  {p.description.map((bullet, bIdx) => (
                    <li key={bIdx} className="leading-tight">{bullet}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Achievements section */}
      {data.achievements && data.achievements.length > 0 && (
        <div className="mb-4">
          <h2 className="text-sm font-bold tracking-wide uppercase border-b border-gray-300 pb-0.5 mb-2 font-serif">Achievements & Extra-Curriculars</h2>
          <ul className="list-disc list-outside ml-4 text-gray-700 space-y-0.5">
            {data.achievements.map((ach, idx) => (
              <li key={idx} className="leading-tight">{ach}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Certifications section */}
      {data.certifications && data.certifications.length > 0 && (
        <div>
          <h2 className="text-sm font-bold tracking-wide uppercase border-b border-gray-300 pb-0.5 mb-2 font-serif">Certifications</h2>
          <ul className="list-disc list-outside ml-4 text-gray-700 space-y-0.5">
            {data.certifications.map((cert, idx) => (
              <li key={idx} className="leading-tight">{cert}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
