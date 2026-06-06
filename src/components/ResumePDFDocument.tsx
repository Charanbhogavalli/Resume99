import React from "react";
import { Document, Page, Text, View, StyleSheet, Link } from "@react-pdf/renderer";

interface Profile {
  platform: string;
  url: string;
}

interface ResumePDFProps {
  data: {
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
  };
}

const styles = StyleSheet.create({
  page: {
    paddingTop: 36,
    paddingBottom: 36,
    paddingLeft: 40,
    paddingRight: 40,
    fontFamily: "Times-Roman",
    fontSize: 10,
    lineHeight: 1.3,
    color: "#111111",
  },
  header: {
    alignItems: "center",
    marginBottom: 10,
  },
  name: {
    fontSize: 20,
    fontFamily: "Times-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  contactRow: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    fontSize: 9,
    color: "#333333",
  },
  contactSeparator: {
    marginHorizontal: 4,
  },
  link: {
    color: "#111111",
    textDecoration: "underline",
  },
  section: {
    marginTop: 6,
    marginBottom: 2,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Times-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  divider: {
    borderBottomWidth: 0.8,
    borderBottomColor: "#111111",
    marginBottom: 4,
  },
  // Education Styles
  eduHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    fontFamily: "Times-Bold",
  },
  eduSub: {
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 9,
    marginTop: 1,
    marginBottom: 4,
  },
  // Project Styles
  projectHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    fontFamily: "Times-Bold",
    marginTop: 2,
    marginBottom: 2,
  },
  projectTitle: {
    fontFamily: "Times-Bold",
  },
  projectTech: {
    fontFamily: "Times-Italic",
    fontSize: 9,
    color: "#333333",
  },
  projectDate: {
    fontFamily: "Times-Roman",
    fontSize: 9,
  },
  // Bullet point list
  bulletList: {
    marginLeft: 12,
    marginBottom: 4,
  },
  bulletRow: {
    flexDirection: "row",
    marginBottom: 1.5,
  },
  bulletSymbol: {
    width: 6,
    fontSize: 8,
    marginTop: 1,
  },
  bulletText: {
    flex: 1,
    fontSize: 9.5,
    color: "#222222",
  },
  // Skills Styles
  skillsContainer: {
    marginTop: 2,
    marginBottom: 4,
  },
  skillLine: {
    flexDirection: "row",
    marginBottom: 2,
  },
  skillCategory: {
    fontFamily: "Times-Bold",
    width: 100,
  },
  skillItems: {
    flex: 1,
    color: "#222222",
  },
});

export default function ResumePDFDocument({ data }: ResumePDFProps) {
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
    <Document title={`${data.name} Resume`} author={data.name}>
      <Page size="LETTER" style={styles.page}>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{data.name}</Text>
          <View style={styles.contactRow}>
            <Text>{data.phone}</Text>
            <Text style={styles.contactSeparator}>|</Text>
            <Link style={styles.link} src={`mailto:${data.email}`}>
              <Text>{data.email}</Text>
            </Link>
            {data.profiles && data.profiles.map((p, idx) => (
              <React.Fragment key={p.platform}>
                <Text style={styles.contactSeparator}>|</Text>
                <Link style={styles.link} src={p.url}>
                  <Text>{p.url.replace(/https?:\/\//, "")}</Text>
                </Link>
              </React.Fragment>
            ))}
          </View>
        </View>

        {/* Education */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Education</Text>
          <View style={styles.divider} />
          <View style={styles.eduHeader}>
            <Text>{data.college}</Text>
            <Text style={{ fontFamily: "Times-Roman", fontSize: 9 }}>India</Text>
          </View>
          <View style={styles.eduSub}>
            <Text>Bachelor of Technology (Branch: {data.branch})</Text>
            <Text>{graduationYear}</Text>
          </View>
        </View>

        {/* Skills */}
        {data.skills && data.skills.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Technical Skills</Text>
            <View style={styles.divider} />
            <View style={styles.skillsContainer}>
              {data.skills.map((s, idx) => (
                <View key={idx} style={styles.skillLine}>
                  <Text style={styles.skillCategory}>{s.category}:</Text>
                  <Text style={styles.skillItems}>{s.items.join(", ")}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Projects */}
        {data.projects && data.projects.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Projects</Text>
            <View style={styles.divider} />
            {data.projects.map((p, idx) => (
              <View key={idx} style={{ marginBottom: 4 }}>
                <View style={styles.projectHeader}>
                  <Text style={styles.projectTitle}>
                    {p.title} <Text style={styles.projectTech}>| {p.technologies}</Text>
                  </Text>
                  <Text style={styles.projectDate}>Project</Text>
                </View>
                <View style={styles.bulletList}>
                  {p.description.map((bullet, bIdx) => (
                    <View key={bIdx} style={styles.bulletRow}>
                      <Text style={styles.bulletSymbol}>•</Text>
                      <Text style={styles.bulletText}>{bullet}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Achievements */}
        {data.achievements && data.achievements.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Achievements & Extra-Curriculars</Text>
            <View style={styles.divider} />
            <View style={styles.bulletList}>
              {data.achievements.map((ach, idx) => (
                <View key={idx} style={styles.bulletRow}>
                  <Text style={styles.bulletSymbol}>•</Text>
                  <Text style={styles.bulletText}>{ach}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Certifications */}
        {data.certifications && data.certifications.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Certifications</Text>
            <View style={styles.divider} />
            <View style={styles.bulletList}>
              {data.certifications.map((cert, idx) => (
                <View key={idx} style={styles.bulletRow}>
                  <Text style={styles.bulletSymbol}>•</Text>
                  <Text style={styles.bulletText}>{cert}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

      </Page>
    </Document>
  );
}
