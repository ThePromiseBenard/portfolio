# Phase 5.1 content review

## Editorial direction

Lead with the work someone can use. A customer checks a balance. A client books a time that a member of staff can cover. A developer fixes a form error once for several teams. Those examples explain what “Product Engineer” means here. Keep the story of teaching in Uyo and on YouTube close to the work.

The identity changes are in the site. The suggested copy below is for review. It draws on the [profile](../src/content/profile.ts), [career history](../src/content/career.ts), [page introductions](../src/lib/site.ts) and public pages in the local development site. Employment records, project measurements and ownership of external profiles still need confirmation.

## Where each name belongs

- **Promise Benard Augustine** introduces the person on Home, About and the CV. It also identifies the author in page titles, search results, social previews and RSS.
- **ThePromisebenard** signs the typewriter note, article bylines and footer. The archive label reads “Tales by Thepromisebenard”. The structured author record connects the alias to the full name. Account URLs retain their existing spellings.
- **The portrait and signature** mark the home link and social cards. The browser icon uses the same close-up of the homepage portrait.
- **Product Engineer** describes the work today. The CV and project pages keep the original job titles, including Software Engineer at Zynta.

## Home

The current introduction starts with “For eight years”. That number needs maintenance and can imply eight years across all three sectors. The single portrait also means someone landing here no longer sees the teaching biography. Give that part of the story a sentence.

> I build software for people sending money across borders, booking appointments and running public services. I also teach web development on YouTube.

Link “teach web development” to the existing channel. Keep **Explore my work** and **Get in touch**. The previous off-duty biography mentioned family, games and community work. A short personal note on About would suit it better than a third homepage action.

## About

“Where it started” works well with the timeline. The current introduction, “found myself teaching along the way”, misses the specific connection between helping classmates and teaching online.

> I studied physics in Abuja and learned to build websites in Uyo. I started teaching by helping classmates write their first lines of code. These days, I teach on YouTube.

Retain the year links. Consider the following edits to the timeline.

- **2018** — “In Uyo, I led a team of six trainees through our final project at Start Innovation Hub.” This reconciles the CV’s six trainees with the timeline’s five teammates plus Promise.
- **2022** — The timeline covers teaching and community work. Add “That year I also joined Platform Technologies in Enugu, where I built the first admin dashboard for an AI product.” Link to the Platform case study.
- **2023** — The date currently places Livwell’s first customer in 2023. Use “I joined Livwell to lead frontend work on scheduling for wellness businesses” until the onboarding year is confirmed.
- **Today** — The last entry is 2025. Add a current focus only when there is a specific update to share. A possible personal closing is “Away from work, I play games, spend time with family and volunteer with the Anambra Tech Community.”

## Work and case studies

Phase 5.4 update. Promise confirmed the 10% reduction at Vascon and chose explanatory diagrams for the four projects. The original suggestions below record the questions raised during the audit.

Keep the project names, roles and dates easy to scan. The introductory count and the hard-coded date range will age as projects are added. The most useful introduction tells a reader what connects the projects.

> I’ve worked on both sides of a booking, from the calendar a client sees to the dashboard a business uses. My other projects include cross-border payments, a shared component library and tools for an AI team.

### Vascon Technologies

The headline, conclusion and CV all repeat a 10% delivery-time reduction. None names the baseline, comparison period or measurement. The form example is a useful illustration, but the conditional “I’d” leaves readers guessing what shipped.

**Suggested headline**\
Built Vascon Bits, a shared component library for government software.

**Suggested opening**\
At Vascon, I led the team building reusable interface components for projects in Nigeria’s oil and gas sector. We also introduced Jest and Cypress tests.

Keep the 10% figure if the comparison can be explained in a sentence. Otherwise use the scope of the work above in all three places. Add one component the team actually shipped and an example of a change that reached more than one project.

### Livwell Inc.

The scheduling problem is the strongest story. Put it ahead of the rewrite and keep the team’s first customer as a shared outcome.

**Suggested headline**\
Built scheduling for clients and staff at Livwell.

**Suggested opening**\
A client needs a free slot. The business needs someone on shift to take the appointment. I led the frontend team that built both views and rewrote the dashboard in React and Next.js.

Confirm which work was needed to onboard the first customer and when it happened. Keep that detail in the case study and use it consistently on the CV and timeline.

### Zynta

The existing text correctly calls 250 ms a target. Readers may still interpret a headline number as measured performance. Lead with the customer’s task and give the target its own sentence.

**Suggested headline**\
Rebuilt the dashboard customers use to check cross-border payments.

**Suggested opening**\
When you’re waiting for a payment, the useful moment is when you can read your balance. I rebuilt Zynta’s customer dashboard and set a 250 ms response target for the API behind it.

Only add a measured result if the endpoint, measurement window and observed figures are available. The current end-to-end timing example is a proposed method.

### Platform Technologies

The generic TypeScript example could describe almost any project. Use the first admin dashboard as the story and keep RELEN separate so the two products are easy to distinguish.

**Suggested headline**\
Built an AI product’s first admin dashboard at Platform Technologies.

**Suggested opening**\
In Enugu, I built the frontend and the first dashboard for the team administering an AI product. I introduced TypeScript while the product was still in development.

Add one real administrative task if it can be shared. Keep the RELEN search work in a separate sentence. Avoid implying that the AI product launched.

## Writing and the article reader

The existing introduction has personality. Keep “the physics I keep coming back to”. The archive and individual articles use the same alias, including the preview in Studio.

The development archive currently includes **Grand Finale**. Its summary and opening read like an editor trial, and the code sample needs a language and filename check. Keep it out of the launch selection unless it is intended as a finished essay. No article was edited, published or unpublished during this review.

A strong first technical essay could be **When does a payment feel fast?** Use the time between opening a dashboard and seeing a balance to explain the difference between a server response and a user’s wait. Label any example timings as illustrative. Keep the prototype essays unpublished.

## CV

The introduction now matches the homepage. Keep the seven roles and the one-page print layout. The three latest roles overlap during 2025. Month ranges or a short engagement label would help readers understand the sequence once the details are confirmed. The tools line could be easier to scan if grouped by use.

> Frontend — TypeScript, JavaScript, React, Next.js, Vue, Nuxt.\
> Backend — Node.js, NestJS, Go, C#.\
> Data — PostgreSQL, MySQL, MongoDB.

Retain only tools Promise wants to discuss in an interview. Check the one-page layout after any additional copy. The education entry and timeline agree on the University of Abuja, physics and 2011–2017.

## Contact and social profiles

Keep “What are you working on?” It works for employers, collaborators and students. A more direct follow-up could be “Email me about a role, a product you’re building or a question from one of my lessons.”

The homepage action, contact section and CV use the same email address. The footer and structured data use the same GitHub, LinkedIn and YouTube destinations. Confirm the preferred public inbox and profile destinations before launch. The Sanity account’s project name remains unchanged.

## Decisions that affect more than one page

1. **Vascon** — Keep the confirmed 10% figure. Add the comparison period and baseline if those details become available.
2. **Livwell** — When did the first customer join, and which part of the dashboard made onboarding possible?
3. **Work history** — Which roles overlapped, and what should readers know about work since 2025? Month ranges are enough if the engagements were concurrent.
4. **Writing** — Which finished essay, if any, should lead the archive at launch? The existing empty state can point readers to YouTube until one is ready.
