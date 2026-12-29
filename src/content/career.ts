import { projects } from "./projects";

export type ProjectSlug = (typeof projects)[number]["slug"];

type Role = {
  dates: string;
  role: string;
  contribution: string;
};

type Study = Role & {
  headline: [string, string];
  summary: string;
  tools: string;
  sections: { heading: string; paragraphs: string[] }[];
};

const studies: Record<ProjectSlug, Study> = {
  vascon: {
    dates: "2025",
    role: "Frontend Lead",
    contribution:
      "Led development of Vascon Bits, a shared component library that cut project delivery time by 10%. Introduced Jest and Cypress testing.",
    headline: ["A shared library for", "government software."],
    summary:
      "I led the development of Vascon Bits, a component library for teams building software for Nigerian government agencies. It helped us cut project delivery time by 10%.",
    tools: "Vascon Bits, Jest, Cypress",
    sections: [
      {
        heading: "What should two forms share?",
        paragraphs: [
          "Our teams at Vascon worked with government agencies in Nigeria’s oil and gas sector. With each component we put in Vascon Bits, we had to decide how much of an agency’s way of working belonged in the library.",
          "Take two fields you might find on an application form. One asks for a company name. The other asks for a permit number. They look almost identical, right up to the moment someone enters an invalid answer.",
        ],
      },
      {
        heading: "Where I’d draw the line",
        paragraphs: [
          "I’d let the application check the permit number and supply the error message. The shared field would put that message next to the input and connect the two so a screen reader can announce the error.",
          "That split leaves each team with some validation code to write. In return, a change to the permit rules stays in one application. A fix to how the field announces errors can reach every team using the component.",
        ],
      },
      {
        heading: "The cost of a shared change",
        paragraphs: [
          "Reusing components saved us time, but a mistake in one shared field could affect several projects. Alongside the library, I introduced Jest and Cypress testing and led changes to our deployment pipeline.",
          "My test for a reusable component is to ask who should have to review the next change. If a small change to a permit rule needs every team’s attention, the library knows too much about permits.",
        ],
      },
    ],
  },
  livwell: {
    dates: "2023–25",
    role: "Frontend Team Lead",
    contribution:
      "Rebuilt the dashboard in React and Next.js and led scheduling for staff and clients. The rewrite helped bring Livwell’s first customer on board.",
    headline: ["One appointment,", "two calendars."],
    summary:
      "At Livwell, I led the frontend team building scheduling for wellness businesses and their clients. Our dashboard rewrite helped the team bring its first customer on board.",
    tools: "React, Next.js",
    sections: [
      {
        heading: "Is Friday morning free?",
        paragraphs: [
          "Say you can make an appointment any time between ten and noon. The person you want to see works from nine to eleven. For an hour-long session, there’s just one start time that works for both of you.",
          "Now put another booking at ten. The staff member is still on shift, but that appointment has disappeared from your options. That distinction matters on both sides of the desk.",
        ],
      },
      {
        heading: "What each person needs to see",
        paragraphs: [
          "I rewrote the business dashboard in React and Next.js and led the frontend work on scheduling for staff and clients. A business owner needs to see shifts alongside existing bookings. A client just needs to pick a time they can book.",
          "Giving each person their own view means there are two places to check when the rules change. I’d use the same Friday booking to test both. Once the owner sees the appointment on the schedule, a second client should no longer see ten as an option.",
        ],
      },
      {
        heading: "Bringing our first customer on board",
        paragraphs: [
          "The rewrite helped us get the dashboard into production and onboard our first customer. I also changed how we managed versions, deployments and change logs. When the board asked what we’d shipped, we could walk through the release history.",
          "I still like to start a scheduling discussion with a single appointment. Following it from one person’s screen to the other exposes the hard questions much sooner than reviewing each calendar on its own.",
        ],
      },
    ],
  },
  zynta: {
    dates: "2024–25",
    role: "Software Engineer",
    contribution:
      "Rebuilt the customer dashboard for cross-border payments in React and Next.js. Set a 250 ms response target for the NestJS API.",
    headline: ["How long until I", "see my balance?"],
    summary:
      "I rebuilt Zynta’s dashboard for cross-border payments. On the server I could time an API request. On a customer’s phone, the clock runs until the balance appears.",
    tools: "React, Next.js, NestJS",
    sections: [
      {
        heading: "Has the money arrived?",
        paragraphs: [
          "Zynta helps people move money across Africa using local currencies and stablecoins. Imagine opening the dashboard after someone tells you they’ve sent a payment. The page is there. The balance is still loading.",
          "From the browser’s point of view, plenty has happened. From your side of the screen, the one question you came to answer is still open.",
        ],
      },
      {
        heading: "A budget for the API",
        paragraphs: [
          "I rebuilt the customer dashboard in React and Next.js. On the backend, I set a 250 ms response target for the NestJS API. It gave me a specific part of the wait to investigate when a request was slow.",
          "That target covers the work on the server. Even if the API meets it, the request has to travel from the device, the response has to come back and the browser still has to draw the balance.",
        ],
      },
      {
        heading: "Where I’d start the clock",
        paragraphs: [
          "I’d measure the second interval from the moment someone opens the dashboard until the balance is readable. I’d keep the server timing for that same request alongside it.",
          "If the API is within budget and the balance still takes a long time to appear, I’d look at when the page starts the request and what it waits for before displaying the amount. Those two timestamps can change which piece of code I work on next.",
        ],
      },
    ],
  },
  platform: {
    dates: "2022–23",
    role: "Full Stack Developer",
    contribution:
      "Built the frontend and first admin dashboard for an AI product. Introduced TypeScript and worked on search visibility for RELEN.",
    headline: ["An AI team’s", "first dashboard."],
    summary:
      "At Platform Technologies in Enugu, I built the frontend and the first admin dashboard for an AI product. I introduced TypeScript while the product was still in development.",
    tools: "TypeScript",
    sections: [
      {
        heading: "Building while the product changes",
        paragraphs: [
          "I worked on the screens administrators would use to run the product. I also advocated for NestJS on the backend. With both sides still taking shape, I needed a way to see which parts of the dashboard depended on each piece of data.",
          "One question I care about on a dashboard is what an empty space means. Is there nothing to report, or are we still waiting for an answer?",
        ],
      },
      {
        heading: "A zero is an answer",
        paragraphs: [
          "Here’s an example of why I introduced TypeScript. Suppose a dashboard shows a count. Yesterday the API always returned a number. Today it can leave the count out. Defaulting to zero would tell an administrator that someone counted the items and found none.",
          "Making the count optional in the type lets the compiler point out code that still assumes a number. I’d show zero when the count is zero and mark the value as unavailable when it’s missing.",
        ],
      },
      {
        heading: "What the types can tell us",
        paragraphs: [
          "TypeScript gave us a way to trace a change through the dashboard. The trade-off is that someone has to keep the definitions in step with the API. If the server quietly stops sending a value, the compiler has no way of knowing.",
          "In an API review, I’d ask what an administrator would conclude if the value disappeared tomorrow. The answer tells us where we need to check the data as it arrives.",
        ],
      },
    ],
  },
};

export const caseStudies = projects.map((project) => ({
  ...project,
  ...studies[project.slug],
  title: studies[project.slug].headline.join(" "),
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

// The About page draws one line for each. They share a line through the physics years.
export type Thread = "physics" | "teaching" | "building";

export const milestones = [
  {
    year: education.start,
    title: "Studying physics in Abuja.",
    thread: "physics",
    story: `I went to the ${education.school} for a degree in physics. It was my first long stretch of learning to describe something complicated in a few lines.`,
  },
  {
    year: education.end,
    title: "A degree and a new question.",
    thread: "physics",
    story: `I finished my ${education.degree}. The next thing I wanted to learn was how to make things work on the web.`,
  },
  {
    year: earlyRoles.hub.dates,
    title: "Six beginners in Uyo.",
    thread: "teaching",
    story: `I joined ${earlyRoles.hub.name}, led a team of five other trainees and presented our project. I also helped classmates get comfortable with the material.`,
  },
  {
    year: "2019",
    title: "Websites for real clients.",
    thread: "building",
    story: `At ${earlyRoles.dreams.name} I built and launched websites and integrated the team’s chatbot into client projects.`,
  },
  {
    year: "2020",
    title: "An independent stretch.",
    thread: "building",
    story: `I started taking on freelance work through ${earlyRoles.upwork.name}. Over two years I helped clients in different countries rebuild their web applications.`,
  },
  {
    year: "2022",
    title: "Back to teaching.",
    thread: "teaching",
    story:
      "I started teaching on YouTube, volunteered with the Anambra Tech Community and spoke at Google Developer Group Enugu.",
  },
  {
    year: "2023",
    title: "A first customer.",
    thread: "building",
    story:
      "At Livwell, I led the frontend team working on scheduling for wellness businesses. Our dashboard rewrite helped the team welcome its first customer.",
    project: "livwell",
  },
  {
    year: "2024",
    title: "Working across borders.",
    thread: "building",
    story:
      "I joined Zynta to work on cross-border payments in Africa. My work took me from the customer dashboard down to the API.",
    project: "zynta",
  },
  {
    year: studies.vascon.dates,
    title: "A library for the team.",
    thread: "building",
    story:
      "I led the development of Vascon Bits, a component library for teams building software for Nigerian government agencies.",
    project: "vascon",
  },
] satisfies {
  year: string;
  title: string;
  thread: Thread;
  story: string;
  project?: ProjectSlug;
}[];
