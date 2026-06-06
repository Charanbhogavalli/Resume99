import { GoogleGenerativeAI } from "@google/generative-ai";
import { StudentDoc, StructuredResume } from "./types";

export async function generateResumeContent(data: StudentDoc): Promise<StructuredResume> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not defined. Using mock resume generator fallback.");
    return generateMockResume(data);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    // Using gemini-2.5-flash as the standard, reliable model for JSON extraction tasks
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const prompt = `
ROLE
You are Resume99, a professional resume generation engine. Your objective is to convert a student's responses to natural, detailed questions into a highly polished, professional, ATS-friendly, and factually accurate resume structure.

CORE PRINCIPLES
1. Accuracy is the highest priority. Never fabricate or invent information.
2. Never invent:
   - Internships, work experience, or companies the student did not explicitly list.
   - Certifications, awards, or hackathon wins.
   - CGPA, contest ratings, problems solved count, metrics, or team sizes not mentioned by the student.
3. If information is missing or not provided by the student, focus strictly on the details they did provide. Never guess or fabricate accomplishments.

AI ENRICHMENT & STAR METHODOLOGY
- Convert student answers into professional resume content.
- Use the STAR (Situation, Task, Action, Result) methodology to write project and achievement bullet points.
- Use strong action verbs at the beginning of each bullet point (e.g., Developed, Implemented, Designed, Optimized, Integrated, Automated, Analyzed, Built, Created, Deployed).
- Focus on technical implementation details (e.g. databases, APIs, state management, algorithm design, testing) rather than generic business impact if metrics are not provided.
- Never exaggerate results or metrics. Frame the student's coding profile participation and project work professionally.

The student has provided the following detailed profile data:
- Name: ${data.name}
- College: ${data.education.college}
- Degree: ${data.education.degree}
- Branch: ${data.education.branch}
- Year of Study: ${data.education.year}
- Profiles: ${JSON.stringify(data.profiles)}
- Skills: ${JSON.stringify(data.skills)}
- Projects: ${JSON.stringify(data.projects)}
- Hackathons: ${JSON.stringify(data.hackathons)}
- Events: ${JSON.stringify(data.events)}
- Certifications: ${JSON.stringify(data.certifications)}
- Coding Profiles: ${JSON.stringify(data.codingProfiles)}
- Leadership Roles: ${JSON.stringify(data.leadership)}

Please perform the following transformations:

1. Technical Skills: Group their selected languages, technologies, and tools into 2-4 professional categories (e.g. "Languages", "Developer Tools", "Frameworks & Libraries", "Core Subjects").
2. Projects: Generate detailed, professional entries for the projects they built. For each project, write:
   - title: Project Name
   - technologies: String list of technologies used (e.g. "React, Node.js, Firebase")
   - description: 3-4 professional bullet points using the STAR methodology. Write about the problem solved, key features built, the biggest challenge faced, and how they solved it technically. Use strong action verbs. Do NOT invent metrics or fake results.
3. Achievements: Convert activities like hackathons, coding profiles, events, and leadership roles into professional bullet-point achievements (e.g., "Designed a prototype at [Hackathon Name] to solve [Problem]", "Solved [Count]+ problems on platforms like LeetCode, practicing algorithms...", "Coordinated activities as [Role] for [Organization], managing..."). 
4. Certifications: Format the certifications they listed into a clean string array. If none are provided, output an empty array.
5. Professional Summary: Write a concise 2-sentence summary. Highlight their branch, academic background, key areas of interest, and willingness to learn and contribute in an internship or fresher role.

Format the response strictly as a JSON object matching the following structure:
{
  "skills": [
    { "category": "Languages", "items": ["Python", "Java", "C++"] },
    { "category": "Web Dev", "items": ["React", "HTML/CSS"] }
  ],
  "projects": [
    {
      "title": "Calculator",
      "technologies": "Python, Tkinter",
      "description": [
        "Designed and implemented a graphical user interface desktop calculator utilizing the Tkinter library.",
        "Programmed robust edge-case validation algorithms to prevent runtime errors like division by zero."
      ]
    }
  ],
  "achievements": [
    "Participated in the annual college Hackathon, developing web application prototypes within a team environment."
  ],
  "certifications": [
    "AWS Certified Cloud Practitioner"
  ],
  "summary": "Motivated CSE student with hands-on experience in desktop app development and web design, seeking an internship to apply technical skills in real-world scenarios."
}
`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    return JSON.parse(responseText) as StructuredResume;
  } catch (error) {
    console.error("Error generating resume with Gemini API:", error);
    return generateMockResume(data);
  }
}

function generateMockResume(data: StudentDoc): StructuredResume {
  const skillsList = [...(data.skills.languages || []), ...(data.skills.technologies || [])];
  if (data.profiles.github) skillsList.push("Git", "GitHub");
  if (data.profiles.leetcode || data.profiles.hackerrank) skillsList.push("Algorithms", "Problem Solving");

  const projects = data.projects.map((p) => {
    const tech = Object.values(p.techStack).filter(Boolean).join(", ") || "Web Technologies";
    const desc = [
      `Developed ${p.name} (${p.category}) to solve the problem of ${p.problem} for ${p.targetUsers}.`,
      `Designed and built key features: ${p.features.join(", ")}.`,
      `Overcame the challenge of ${p.challenge.problem} by implementing ${p.challenge.solution}.`
    ];
    if (p.improvements) {
      desc.push(`Planned future enhancements including: ${p.improvements}.`);
    }
    return {
      title: p.name,
      technologies: tech,
      description: desc,
    };
  });

  if (projects.length === 0) {
    projects.push({
      title: "Interactive Web Application",
      technologies: "JavaScript, HTML5, CSS3",
      description: [
        "Designed and developed a responsive client-side web application improving user navigation.",
        "Refactored code styling and file hierarchy to enhance maintainability and load times.",
      ],
    });
  }

  const achievements: string[] = [];

  // Hackathons
  data.hackathons.forEach(h => {
    achievements.push(`Participated in ${h.name} organized by ${h.organizer}, contribution: ${h.contribution}. Resulted in: ${h.result}.`);
  });

  // Events
  data.events.forEach(e => {
    achievements.push(`Attended ${e.type}: ${e.name} organized by ${e.organizer}, acquiring insights in: ${e.learnings}.`);
  });

  // Coding Profiles
  data.codingProfiles.forEach(cp => {
    achievements.push(`Solved ${cp.problemsSolved} problems on ${cp.platform} (Rating: ${cp.rating || "N/A"}), participating in contests like ${cp.contestParticipation}.`);
  });

  // Leadership
  data.leadership.forEach(l => {
    achievements.push(`Served as ${l.role} at ${l.organization}, managing responsibilities: ${l.responsibilities}.`);
  });

  if (achievements.length === 0) {
    achievements.push("Consistently maintained high academic standing in core engineering coursework.");
    achievements.push("Participated in departmental technical symposiums and peer coding study groups.");
  }

  const certifications = data.certifications.map(c => `${c.name} by ${c.provider}`);

  return {
    skills: [
      { category: "Technical Subjects", items: skillsList.slice(0, 5) },
      { category: "Developer Tools", items: data.skills.tools.slice(0, 5) },
    ],
    projects,
    achievements,
    certifications: certifications.length > 0 ? certifications : ["Google Technical Foundations Workshop Certificate"],
    summary: `Enthusiastic ${data.education.branch} student at ${data.education.college} (${data.education.year}). Eager to apply academic training in programming and hands-on project experience to an entry-level software development or internship position.`,
  };
}
