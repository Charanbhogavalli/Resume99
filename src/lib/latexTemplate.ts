import { StudentDoc } from "./types";

export function escapeLatex(text: string): string {
  if (!text) return "";
  return text
    .replace(/\\/g, "\\textbackslash{}")
    .replace(/&/g, "\\&")
    .replace(/%/g, "\\%")
    .replace(/\$/g, "\\$")
    .replace(/#/g, "\\#")
    .replace(/_/g, "\\_")
    .replace(/{/g, "\\{")
    .replace(/}/g, "\\}")
    .replace(/~/g, "\\textasciitilde{}")
    .replace(/\^/g, "\\textasciicircum{}");
}

export function generateLatexCode(input: StudentDoc): string {
  const name = escapeLatex(input.name);
  const email = escapeLatex(input.email);
  const phone = escapeLatex(input.phone);
  const college = escapeLatex(input.education.college);
  const degree = escapeLatex(input.education.degree);
  const branch = escapeLatex(input.education.branch);
  const city = escapeLatex(input.city || "India");
  const cgpa = escapeLatex(input.education.cgpa || "");
  const graduationYear = escapeLatex(input.education.graduationYear || "Expected Graduation: TBD");

  // Format profiles dynamically (LinkedIn, GitHub, etc.)
  let profilesLatex = "";
  const pList: string[] = [];
  
  if (input.profiles.linkedin) {
    const cleanUrl = input.profiles.linkedin.replace(/https?:\/\/(www\.)?/, "");
    pList.push(`\\href{${input.profiles.linkedin}}{\\underline{${escapeLatex(cleanUrl)}}}`);
  }
  if (input.profiles.github) {
    const cleanUrl = input.profiles.github.replace(/https?:\/\/(www\.)?/, "");
    pList.push(`\\href{${input.profiles.github}}{\\underline{${escapeLatex(cleanUrl)}}}`);
  }
  if (input.profiles.portfolio) {
    const cleanUrl = input.profiles.portfolio.replace(/https?:\/\/(www\.)?/, "");
    pList.push(`\\href{${input.profiles.portfolio}}{\\underline{${escapeLatex(cleanUrl)}}}`);
  }
  if (input.profiles.leetcode) {
    const cleanUrl = input.profiles.leetcode.replace(/https?:\/\/(www\.)?/, "");
    pList.push(`\\href{${input.profiles.leetcode}}{\\underline{${escapeLatex(cleanUrl)}}}`);
  }
  if (input.profiles.hackerrank) {
    const cleanUrl = input.profiles.hackerrank.replace(/https?:\/\/(www\.)?/, "");
    pList.push(`\\href{${input.profiles.hackerrank}}{\\underline{${escapeLatex(cleanUrl)}}}`);
  }
  if (input.profiles.codechef) {
    const cleanUrl = input.profiles.codechef.replace(/https?:\/\/(www\.)?/, "");
    pList.push(`\\href{${input.profiles.codechef}}{\\underline{${escapeLatex(cleanUrl)}}}`);
  }
  if (input.profiles.geeksforgeeks) {
    const cleanUrl = input.profiles.geeksforgeeks.replace(/https?:\/\/(www\.)?/, "");
    pList.push(`\\href{${input.profiles.geeksforgeeks}}{\\underline{${escapeLatex(cleanUrl)}}}`);
  }

  if (pList.length > 0) {
    profilesLatex = " $|$ " + pList.join(" $|$ ");
  }

  // Profile Bullets
  const summary = input.generatedResume?.summary || "";
  const summaryBullets = summary
    .split(/(?<=\. )|(?<=\.\n)/)
    .map(s => s.trim())
    .filter(s => s.length > 0)
    .map(s => `\\item ${escapeLatex(s)}`)
    .slice(0, 3)
    .join("\n");

  const profileSection = summaryBullets ? `
%-----------PROFILE-----------
\\section{Profile}
\\begin{itemize}[leftmargin=0.15in]
\\small{
${summaryBullets}
}
\\end{itemize}
` : "";

  // Education
  const cgpaDisplay = cgpa ? ` | CGPA: ${cgpa}` : "";
  const educationSection = `
%-----------EDUCATION-----------
\\section{Education}
\\resumeSubHeadingListStart
  \\resumeSubheading
    {${college}}{${city}}
    {${degree} in ${branch}${cgpaDisplay}}{${graduationYear}}
\\resumeSubHeadingListEnd
`;

  // Technical Skills
  const skillsData = input.generatedResume?.skills || [];
  const skillsRows = skillsData
    .map(s => {
      const category = escapeLatex(s.category);
      const items = escapeLatex(s.items.join(", "));
      return `\\textbf{${category}}{: ${items}}`;
    })
    .join(" \\\\\n");

  const skillsSection = skillsData.length > 0 ? `
%-----------TECHNICAL SKILLS-----------
\\section{Technical Skills}
\\begin{itemize}[leftmargin=0.15in, label={}]
\\small{\\item{
${skillsRows}
}}
\\end{itemize}
` : "";

  // Projects
  const projectsData = input.generatedResume?.projects || [];
  const projectsItemsLatex = projectsData
    .map(p => {
      const title = escapeLatex(p.title);
      const tech = escapeLatex(p.technologies);
      const bulletPoints = p.description
        .map(bullet => `\\resumeItem{${escapeLatex(bullet)}}`)
        .join("\n");

      return `
\\resumeProjectHeading
  {\\textbf{${title}} $|$ \\emph{${tech}}}{2026}
\\resumeItemListStart
  ${bulletPoints}
\\resumeItemListEnd`;
    })
    .join("\n");

  const projectsSection = projectsData.length > 0 ? `
%-----------PROJECTS-----------
\\section{Projects}
\\resumeSubHeadingListStart
  ${projectsItemsLatex}
\\resumeSubHeadingListEnd
` : "";

  // Experience (Self-directed Learning based on actual profile details)
  const experienceBullets: string[] = [];
  experienceBullets.push("Built multiple full-stack and AI-focused projects through hands-on learning.");
  if (input.skills.languages.length > 0) {
    experienceBullets.push(`Practiced core programming and problem solving using ${input.skills.languages.slice(0, 3).join(", ")}.`);
  }
  if (input.profiles.github) {
    experienceBullets.push("Used Git, GitHub repositories, and version control workflows for project management.");
  }
  const experienceSection = `
%-----------EXPERIENCE-----------
\\section{Experience}
\\resumeSubHeadingListStart
  \\resumeSubheading
    {Self-Directed Developer and AI Learner}{2025 -- Present}
    {Project-Based Learning}{India}
  \\resumeItemListStart
    ${experienceBullets.map(b => `\\resumeItem{${escapeLatex(b)}}`).join("\n    ")}
  \\resumeItemListEnd
\\resumeSubHeadingListEnd
`;

  // Research Interests
  const researchInterests = [...input.skills.technologies.slice(0, 4)];
  if (researchInterests.length === 0) {
    researchInterests.push("Large Language Models", "Generative AI", "Web Development", "Product Automation");
  }
  const researchSection = `
%-----------RESEARCH INTERESTS-----------
\\section{Research Interests}
\\begin{itemize}[leftmargin=0.15in]
\\small{
  ${researchInterests.map(r => `\\item ${escapeLatex(r)}`).join("\n  ")}
}
\\end{itemize}
`;

  // Courses and Learning
  const courses = input.certifications.map(c => `${c.name} by ${c.provider}`);
  if (courses.length === 0) {
    courses.push("Learning software engineering and application development through projects.");
    courses.push("Practicing Data Structures and Algorithms for technical interviews.");
  }
  const coursesSection = `
%-----------COURSES-----------
\\section{Courses and Learning}
\\begin{itemize}[leftmargin=0.15in]
\\small{
  ${courses.map(c => `\\item ${escapeLatex(c)}`).join("\n  ")}
}
\\end{itemize}
`;

  // Leadership & Activities
  const leadershipItems = (input.leadership || []).map(l => {
    const role = escapeLatex(l.role);
    const org = escapeLatex(l.organization);
    const resp = escapeLatex(l.responsibilities);
    const ach = l.achievements ? escapeLatex(l.achievements) : "";
    
    const bullets = [`\\resumeItem{${resp}}`];
    if (ach) bullets.push(`\\resumeItem{${ach}}`);
    
    return `
\\resumeSubheading
  {${org}}{2025 -- Present}
  {${role}}{India}
\\resumeItemListStart
  ${bullets.join("\n  ")}
\\resumeItemListEnd`;
  }).join("\n");

  const leadershipSection = input.leadership && input.leadership.length > 0 ? `
%-----------LEADERSHIP-----------
\\section{Leadership and Activities}
\\resumeSubHeadingListStart
  ${leadershipItems}
\\resumeSubHeadingListEnd
` : "";

  return `%-------------------------
% Resume in Latex
% Author : Charan Bhogavalli
%------------------------

\\documentclass[letterpaper,11pt]{article}

\\usepackage{latexsym}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage{marvosym}
\\usepackage[usenames,dvipsnames]{color}
\\usepackage{verbatim}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage{fancyhdr}
\\usepackage[english]{babel}
\\usepackage{tabularx}
\\input{glyphtounicode}

\\pagestyle{fancy}
\\fancyhf{}
\\fancyfoot{}
\\renewcommand{\\headrulewidth}{0pt}
\\renewcommand{\\footrulewidth}{0pt}

% Adjust margins
\\addtolength{\\oddsidemargin}{-0.5in}
\\addtolength{\\evensidemargin}{-0.5in}
\\addtolength{\\textwidth}{1in}
\\addtolength{\\topmargin}{-.5in}
\\addtolength{\\textheight}{1.0in}

\\urlstyle{same}

\\raggedbottom
\\raggedright
\\setlength{\\tabcolsep}{0in}

% Sections formatting
\\titleformat{\\section}{
  \\vspace{-4pt}\\scshape\\raggedright\\large
}{}{0em}{}[\\color{black}\\titlerule \\vspace{-5pt}]

% Ensure ATS parsing
\\pdfgentounicode=1

%-------------------------
% Custom commands

\\newcommand{\\resumeItem}[1]{
  \\item\\small{
    {#1 \\vspace{-2pt}}
  }
}

\\newcommand{\\resumeSubheading}[4]{
  \\vspace{-2pt}\\item
    \\begin{tabular*}{0.97\\textwidth}[t]{l@{\\extracolsep{\\fill}}r}
      \\textbf{#1} & #2 \\\\
      \\textit{\\small#3} & \\textit{\\small #4} \\\\
    \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeProjectHeading}[2]{
    \\item
    \\begin{tabular*}{0.97\\textwidth}{l@{\\extracolsep{\\fill}}r}
      \\small#1 & #2 \\\\
    \\end{tabular*}\\vspace{-7pt}
}

\\renewcommand\\labelitemii{$\\vcenter{\\hbox{\\tiny$\\bullet$}}$}

\\newcommand{\\resumeSubHeadingListStart}{\\begin{itemize}[leftmargin=0.15in, label={}]}
\\newcommand{\\resumeSubHeadingListEnd}{\\end{itemize}}
\\newcommand{\\resumeItemListStart}{\\begin{itemize}}
\\newcommand{\\resumeItemListEnd}{\\end{itemize}\\vspace{-5pt}}

%-------------------------------------------
%%%%%% RESUME STARTS HERE %%%%%%%%%%%%%%%%%%%%%%%%%%%%

\\begin{document}

%----------HEADING----------
\\begin{center}
    \\textbf{\\Huge \\scshape ${name}} \\\\ \\vspace{1pt}
    \\small ${phone} $|$ \\href{mailto:${email}}{\\underline{${email}}}${profilesLatex}
\\end{center}

${profileSection}

${educationSection}

${skillsSection}

${projectsSection}

${experienceSection}

${researchSection}

${coursesSection}

${leadershipSection}

\\end{document}
`;
}

/**
 * Hot-swaps a specific section in the existing LaTeX content, keeping human-edited text intact.
 */
export function updateLatexSection(existingLatex: string, sectionName: string, newSectionContent: string): string {
  const sectionHeaders = {
    profile: "%-----------PROFILE-----------",
    education: "%-----------EDUCATION-----------",
    skills: "%-----------TECHNICAL SKILLS-----------",
    projects: "%-----------PROJECTS-----------",
    experience: "%-----------EXPERIENCE-----------",
    research: "%-----------RESEARCH INTERESTS-----------",
    courses: "%-----------COURSES-----------",
    leadership: "%-----------LEADERSHIP-----------"
  };

  const header = sectionHeaders[sectionName as keyof typeof sectionHeaders];
  if (!header || !existingLatex.includes(header)) {
    return existingLatex; // Return original if section header not found
  }

  const startIndex = existingLatex.indexOf(header);
  
  // Find the next section start or end of document
  const possibleEnds = [
    "%-----------PROFILE-----------",
    "%-----------EDUCATION-----------",
    "%-----------TECHNICAL SKILLS-----------",
    "%-----------PROJECTS-----------",
    "%-----------EXPERIENCE-----------",
    "%-----------RESEARCH INTERESTS-----------",
    "%-----------COURSES-----------",
    "%-----------LEADERSHIP-----------",
    "\\end{document}"
  ];

  let nextIndex = -1;
  for (const endMarker of possibleEnds) {
    if (endMarker === header) continue;
    const idx = existingLatex.indexOf(endMarker, startIndex + header.length);
    if (idx !== -1) {
      if (nextIndex === -1 || idx < nextIndex) {
        nextIndex = idx;
      }
    }
  }

  if (nextIndex === -1) {
    nextIndex = existingLatex.indexOf("\\end{document}", startIndex);
  }

  if (nextIndex === -1) {
    return existingLatex;
  }

  const before = existingLatex.substring(0, startIndex);
  const after = existingLatex.substring(nextIndex);

  return before + newSectionContent + "\n" + after;
}
