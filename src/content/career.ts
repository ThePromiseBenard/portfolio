import { projects } from "./projects";

type ProjectSlug = (typeof projects)[number]["slug"];

type Role = {
  dates: string;
  role: string;
  contribution: string;
};

type Study = Role & {
  title: string;
  summary: string;
  sections: { heading: string; text: string }[];
};

const studies: Record<ProjectSlug, Study> = {
  vascon: {
    dates: "2025",
    role: "Frontend Lead",
    contribution:
      "Led development of Vascon Bits, a shared component library that cut project delivery time by 10%. Introduced Jest and Cypress testing.",
    title: "Cut delivery time by 10% with a shared component library.",
    summary:
      "At Vascon, our teams built software for government agencies in Nigeria’s oil and gas sector. I led the development of Vascon Bits, a library that gave those teams a shared set of interface components.",
    sections: [
      {
        heading: "What belongs in the library?",
        text: "Consider two fields on an application form. One asks for a company name, the other for a permit number. Both need a label, a visible focus state and a way to explain an error. Each has its own rules for what counts as a valid answer.",
      },
      {
        heading: "Where I’d draw the line",
        text: "I’d give the shared field the job of placing the error beside the input and associating the two for a screen reader. The application decides whether the permit number is valid. That way, a team can fix how errors are announced in every form without having to know the rules for issuing permits.",
      },
      {
        heading: "What changed at Vascon",
        text: "The library helped reduce project delivery time by 10%. I also led changes to our deployment pipeline and introduced testing with Jest and Cypress.",
      },
    ],
  },
  livwell: {
    dates: "2023–25",
    role: "Frontend Team Lead",
    contribution:
      "Rebuilt the dashboard in React and Next.js and led scheduling for staff and clients. The rewrite helped bring Livwell’s first customer on board.",
    title: "Rebuilt a wellness dashboard and helped onboard the first customer.",
    summary:
      "A booking at a wellness business depends on who’s working and when a client can come in. I led the frontend team that built scheduling for both, alongside a rewrite of the dashboard.",
    sections: [
      {
        heading: "The first customer",
        text: "Livwell was building a set of tools for wellness businesses. I rewrote the dashboard in React and Next.js. That work helped us get the product into production and bring our first customer on board.",
      },
      {
        heading: "Two views of one appointment",
        text: "Imagine a client looking for a Friday appointment. They want to know which times are free. The owner needs to see who’s on shift and which appointments are already booked. I led the team that delivered scheduling for both groups.",
      },
      {
        heading: "After the release",
        text: "I changed how we managed versions, deployments and change logs. When it was time to update the board, the team could use the release history to explain what had shipped.",
      },
    ],
  },
  zynta: {
    dates: "2024–25",
    role: "Software Engineer",
    contribution:
      "Rebuilt the customer dashboard for cross-border payments in React and Next.js. Set a 250 ms response target for the NestJS API.",
    title: "Set a 250 ms response target for a cross-border payments API.",
    summary:
      "Zynta helps people move money across Africa using local currencies and stablecoins. I rebuilt the customer dashboard and introduced a response time target for the API behind it.",
    sections: [
      {
        heading: "Waiting on a balance",
        text: "Think about the moment you open a payments app to check whether money has arrived. The frame of the page can appear almost immediately. You’re still waiting until you can read the balance.",
      },
      {
        heading: "What the number means",
        text: "I worked on the dashboard in React and Next.js and the API in NestJS. On the backend, I set a goal of 250 milliseconds for a response. That target covered one part of the wait.",
      },
      {
        heading: "The customer’s clock",
        text: "The request still has to reach the server, travel back to the device and turn into a number on the screen. To understand the customer’s experience, I’d start the clock when they open the page and stop it when the amount is readable.",
      },
    ],
  },
  platform: {
    dates: "2022–23",
    role: "Full Stack Developer",
    contribution:
      "Built the frontend and first admin dashboard for an AI product. Introduced TypeScript and worked on search visibility for RELEN.",
    title: "Built the first admin dashboard for an AI product in development.",
    summary:
      "At Platform Technologies in Enugu, I built the frontend for a new product and introduced TypeScript to the codebase. I also worked on search visibility for the team’s RELEN project.",
    sections: [
      {
        heading: "An internal audience",
        text: "The product was still in development. My part was the frontend layer and the dashboard administrators would use to work with it.",
      },
      {
        heading: "Making a change visible",
        text: "I introduced TypeScript to catch mistakes as the product changed. For example, suppose the API makes a number optional. Updating the type shows us where the dashboard still expects to receive a number every time.",
      },
      {
        heading: "Alongside the dashboard",
        text: "I also advocated for NestJS on the backend and worked on search engine optimisation for RELEN.",
      },
    ],
  },
};

export const caseStudies = projects.map((project) => ({
  ...project,
  ...studies[project.slug],
}));

const earlyRoles = {
  upwork: {
    name: "Upwork",
    dates: "2020–22",
    role: "Freelance Developer",
    contribution: "Built and redesigned web applications for clients in several countries.",
  },
  dreams: {
    name: "Digital Dreams",
    dates: "2018–19",
    role: "Web Developer Intern",
    contribution: "Built and launched client websites and integrated the team’s chatbot.",
  },
  hub: {
    name: "Start Innovation Hub",
    dates: "2018",
    role: "Web Developer Trainee",
    contribution: "Led a team of six trainees through our final project in Uyo.",
  },
} satisfies Record<string, Role & { name: string }>;

export const experience = [...caseStudies, ...Object.values(earlyRoles)];
export const education = {
  school: "University of Abuja",
  degree: "BSc in Physics",
  start: "2011",
  end: "2017",
};
export const tools =
  "TypeScript, JavaScript, React, Next.js, Vue, Nuxt, Node.js, NestJS, Go, C#, PostgreSQL, MySQL and MongoDB.";
export const community =
  "Tech educator on YouTube, Anambra Tech Community volunteer and speaker at GDG Enugu in 2022.";

export const milestones = [
  {
    year: education.start,
    title: "Studying physics in Abuja.",
    story: `I went to the ${education.school} for a degree in physics. It was my first long stretch of learning to describe something complicated in a few lines.`,
  },
  {
    year: education.end,
    title: "A degree and a new question.",
    story: `I finished my ${education.degree}. The next thing I wanted to learn was how to make things work on the web.`,
  },
  {
    year: earlyRoles.hub.dates,
    title: "Six beginners in Uyo.",
    story: `I joined ${earlyRoles.hub.name}, led a team of five other trainees and presented our project. I also helped classmates get comfortable with the material.`,
  },
  {
    year: "2019",
    title: "Websites for real clients.",
    story: `At ${earlyRoles.dreams.name} I built and launched websites and integrated the team’s chatbot into client projects.`,
  },
  {
    year: "2020",
    title: "An independent stretch.",
    story: `I started taking on freelance work through ${earlyRoles.upwork.name}. Over two years I helped clients in different countries rebuild their web applications.`,
  },
  {
    year: "2022",
    title: "Back to teaching.",
    story:
      "I started teaching on YouTube, volunteered with the Anambra Tech Community and spoke at Google Developer Group Enugu.",
  },
  {
    year: "2023",
    title: "A first customer.",
    story:
      "At Livwell, I led the frontend team working on scheduling for wellness businesses. Our dashboard rewrite helped the team welcome its first customer.",
    project: "livwell",
  },
  {
    year: "2024",
    title: "Working across borders.",
    story:
      "I joined Zynta to work on cross-border payments in Africa. My work took me from the customer dashboard down to the API.",
    project: "zynta",
  },
  {
    year: studies.vascon.dates,
    title: "A library for the team.",
    story:
      "I led the development of Vascon Bits, a component library for teams building software for Nigerian government agencies.",
    project: "vascon",
  },
] satisfies { year: string; title: string; story: string; project?: ProjectSlug }[];
