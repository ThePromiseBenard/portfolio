const givenNames = "Promise Benard";
const surname = "Augustine";

export const profile = {
  givenNames,
  surname,
  name: `${givenNames} ${surname}`,
  alias: "ThePromisebenard",
  writingLabel: "Tales by Thepromisebenard",
  title: "Product Engineer",
  location: "Nigeria",
  email: "promisebenard1@gmail.com",
  github: "https://github.com/ThePromiseBenard",
  youtube: "https://www.youtube.com/@thepromisebenard",
  linkedin: "https://www.linkedin.com/in/thepromisebenard/",
  bio: "For eight years I’ve built interfaces and APIs for people sending money across borders, booking appointments and running public services.",
} as const;
