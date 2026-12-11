// All the "about me" info lives here so it's easy to keep up to date.

export const profile = {
  name: "Ruslana Korolov",
  email: "rkorol@uw.edu",
  github: "https://github.com/rkorolov",
  linkedin: "https://www.linkedin.com/in/ruslana-korolov/",
  school: "University of Washington",
  major: "Electrical & Computer Engineering",
  majorLink: "https://www.ece.uw.edu/",
  minor: "Applied Math",
  year: "third year",
};

export const experience = [
  {
    role: "Jr. Software Development Engineer",
    org: "Amazon",
    current: true,
  },
  {
    role: "Lead Teaching Assistant",
    org: "Paul G. Allen School of Computer Science & Engineering",
    detail: "CSE 121 × 4 quarters",
    link: "https://courses.cs.washington.edu/courses/cse14x/ta/",
  },
];

export const projects = [
  {
    group: "hackathons",
    items: [
      { title: "Tides", when: "WINFO '26", descr: "Case study on an accessibility-focused navigation app.", link: "https://tidal-wave.vercel.app/", linkName: "website" },
      { title: "Lumivita", when: "Hacktech '25", descr: "A full-stack healthcare platform with tailored interfaces for patients and caregivers.", link: "https://github.com/rkorolov/lumivita", linkName: "github" },
      { title: "DubGrind", when: "Open Source AI '25", descr: "A Discord bot powered by an AI agent that helps students study smarter, not harder.", link: "https://github.com/rkorolov/dubGrind", linkName: "github" },
      { title: "QuestForge", when: "DubHacks '24", descr: "An RPG that turns schoolwork, physical wellbeing, and emotional wellness into quests.", link: "https://github.com/itsrobel/QuestForge", linkName: "github" },
      { title: "BrainVoyager", when: "NeuroHackathon '24", descr: "Data visualizations in 3D space, to make data literacy more engaging.", link: "https://github.com/rkorolov/brain-voyager-host", linkName: "github" },
    ],
  },
  {
    group: "research",
    items: [
      { title: "RF Harvester", descr: "Optimizing the design of an existing RF energy harvester.", link: "https://docs.google.com/presentation/d/1qMhUmnOYmW8eBreNw60mEJYZoqtzFpsS_9COkfWaucQ/edit?usp=sharing", linkName: "slides" },
    ],
  },
  {
    group: "misc",
    items: [
      { title: "Website for MESH", descr: "Full-stack website for a UW student organization." },
      { title: "Eat Together — buddy recs", descr: "A buddy recommendation feature for the Eat Together app." },
    ],
  },
];

export const organizations = [
  { org: "Phi Sigma Rho", role: "Greek Social Chair" },
  { org: "Washington Yacht Club", role: "Website & Database Manager" },
  { org: "Society of Women Engineers", role: "Member" },
];

// The hero "magazine cover". With one painting it's a fixed cover; list several
// (slugs from content/paintings, e.g. ["sea-and-clouds", "windmill", "farmhouse"])
// and the cover rotates through them daily.
export const cover = {
  paintings: ["sea-and-clouds"],
  // corner: "Vol. 26",      // optional text for the top-right corner of the cover
  // issueDate: "Sept. 15, 2026", // uncomment to pin a fixed date; otherwise it shows today's
};
