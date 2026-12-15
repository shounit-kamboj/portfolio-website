// ─────────────────────────────────────────────────────────────
// All the copy on the site lives here. Work and Fun both read it.
//
// Adding a project, skill group or interest here also adds a stop
// on its island: the islands lay out their stops automatically.
// Each one names a `landmark` (the object drawn at its stop);
// the options are in src/fun/landmarks.ts.
// ─────────────────────────────────────────────────────────────

import type { LandmarkKey } from './fun/landmarkKeys';

export interface Link { label: string; href: string; }

export interface Project {
  name: string;
  summary: string;
  stack: string;
  link?: Link;
  status?: string;        // e.g. "In progress"
  landmark: LandmarkKey;
}

export interface SmallBuild { name: string; summary: string; link: Link; }
export interface SkillGroup { label: string; items: string; landmark: LandmarkKey; }
export interface Interest { name: string; text: string; landmark: LandmarkKey; }

const GH = 'https://github.com/shounit-kamboj';

export const profile = {
  name: 'Shounit Kamboj',
  headline: 'Software engineering student',
  subline: 'UVic. Open to co-op in 2027.',
  email: 'shoun7777@gmail.com',
  github: GH,
  linkedin: 'https://www.linkedin.com/in/shounit-kamboj-456998261',
  githubLabel: 'github.com/shounit-kamboj',
  resume: '/resume.pdf',   // put your résumé at public/resume.pdf
  copyright: '© 2026 Shounit Kamboj',
};

export const about = {
  paragraphs: [
    "I'm a software engineering student at UVic, specializing in data mining, AI and machine learning.",
    'I am currently focused on learning about distributed systems and scalability,',
    'Outside of my software related interests, my hobbies consist of powerlifting, basketball, and golf',
  ],
  footnote: 'Looking for a co-op term in 2027.',
};

export const projects: Project[] = [
  {
    name: 'Collar PL',
    summary: "Athlete management dashboard for powerlifting coaches. Helping coaches with payments, training updates, and their athlete's preps ",
    stack: 'React, TypeScript, Express, PostgreSQL, Node',
    link: { label: 'collarpl.com', href: 'https://www.collarpl.com' },
    landmark: 'powerRack',
  },
  {
    name: 'MockPal AI',
    summary: 'A mock interview chatbot that writes questions for a specific job posting, guided by a bank of over 4,000 interview questions, using RAG with MMR to get relevant and distinct questions',
    stack: 'Python, FastAPI, Qdrant, LlamaIndex, OpenAI',
    link: { label: 'GitHub', href: `${GH}/mockPalAi` },
    landmark: 'interview',
  },
  {
    name: 'NBA Season Predictor',
    summary: 'Predicts game winners and final standings for a full NBA season with a random forest model.',
    stack: 'Python, scikit-learn, Pandas',
    link: { label: 'Live demo', href: 'https://nbaseasonpredictor2024-2025.netlify.app' },
    landmark: 'hoopChart',
  },
  {
    name: 'HTTP server in C',
    status: 'In progress',
    summary: 'A multithreaded HTTP server written in C.',
    stack: 'C',
    link: { label: 'GitHub', href: `${GH}/c-http-server` },
    landmark: 'serverRack',
  },
];

// Shown together as the last stop on the projects island (the shelf), and as their own row in Work
export const smallBuilds: SmallBuild[] = [
  { name: 'YouTube Ad Skipper', summary: 'A Chrome extension that mutes YouTube ads and skips ahead past them.', link: { label: 'GitHub', href: `${GH}/YT-Ad-Skipper` } },
  { name: 'PDF merger', summary: 'A Python command-line tool that merges PDFs.', link: { label: 'GitHub', href: `${GH}/pdfmerger` } },
  { name: 'Blackjack', summary: 'A browser blackjack game in HTML, CSS and JavaScript.', link: { label: 'GitHub', href: `${GH}/Blackjack-js` } },
  { name: 'Iris classifier', summary: 'A small PyTorch neural network that sorts iris flowers into species.', link: { label: 'GitHub', href: `${GH}/ANN` } },
];

export const skills: SkillGroup[] = [
  {
    label: 'Languages',
    items: 'TypeScript, Python, JavaScript, SQL, Java, C, Bash, HTML/CSS',
    landmark: 'books',
  },
  {
    label: 'Frameworks',
    items: 'React, Node.js, Express, FastAPI, scikit-learn, pandas, PyTorch, LlamaIndex, NumPy, Better Auth, Drizzle ORM, Matplotlib, WebGL',
    landmark: 'scaffold',
  },
  {
    label: 'Tools',
    items: 'PostgreSQL, Git, Docker, Linux, Qdrant, OpenAI API, Vitest, JUnit, Playwright, Vercel, Railway, Neon, Inngest, Vite, Jira, Agile, BeautifulSoup, Wireshark',
    landmark: 'pegboard',
  },
];

// Fun only
export const interests: Interest[] = [
  { name: 'Powerlifting', text: 'Competed for the first time in 2023, and fell in love with it. I have competed at the national level multiple' +
        ' times and even had the privilege of being on team Canada for Bench Worlds 2026 in Poland! ', landmark: 'benchPress' },

  { name: 'Basketball', text: 'My first love! I picked up a basketball for the first time in grade 3, and it is the reason I have learnt so ' +
        'many important communication skills. Going to the park to shoot around with my friends is still one of my favourite things to do', landmark: 'hoopBalls' },

  { name: 'Golf', text: 'My newest hobby, there is nothing I enjoy more than being bad at something. Getting the chance to see constant ' +
        'improvements every time is such a special feeling, and a great reminder that putting in work does result in real progress. (just dont ask what my current handicap is)', landmark: 'golfGreen' },
];

export const education = {
  school: 'University of Victoria, BSEng in Software Engineering',
  detail: 'Specializing in data mining, AI and machine learning. Expected December 2028.',
};

export const availability = 'Looking for Co-ops in 2027. Happy to relocate.';
