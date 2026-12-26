export const profile = {
  name: "Promise Benard",
  surname: "Augustine",
  title: "Software engineer",
  location: "Nigeria",
  email: "promisebenard1@gmail.com",
  github: "https://github.com/ThePromiseBenard",
  youtube: "https://www.youtube.com/@thepromisebenard",
  linkedin: "https://www.linkedin.com/in/thepromisebenard/",
} as const;

export const portraits = [
  {
    id: "engineer",
    label: "Engineer",
    alt: "Promise in glasses, resting his chin on one hand.",
    bio: "For eight years I’ve built interfaces and APIs for people sending money across borders, booking appointments and running public services.",
    action: "Explore my work",
    href: "/work",
  },
  {
    id: "teacher",
    label: "Teacher",
    alt: "Promise smiling, wearing glasses and a black shirt.",
    bio: "I started by helping classmates write their first lines of code in Uyo. Today I teach web development on YouTube, one example at a time.",
    action: "Watch my lessons",
    href: profile.youtube,
  },
  {
    id: "off-duty",
    label: "Off duty",
    alt: "Promise leaning on a table and looking at the camera.",
    bio: "I studied physics in Abuja. Outside work, I make time for family, play games and volunteer with the Anambra Tech Community.",
    action: "Read my story",
    href: "/about",
  },
] as const;

export type PortraitId = (typeof portraits)[number]["id"];
