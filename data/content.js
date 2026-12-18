// Everything the site says lives here. Edit this file, not the components.
// Empty strings ('') show as "soon" until you fill them in.

export const ME = {
  name: 'Shashwat Tiwari',
  first: 'Shashwat',
  role: 'AI Security Engineer',
  alsoKnownAs: ['Application Security', 'Full-Stack', 'Secure Systems'],
  location: 'New Delhi, India',
  school: 'IIT Madras · BS in AI & ML',
  tagline: 'i build it, then i try to break it.',
  intro:
    'I design and build products, then attack them to see what holds. Right now I’m focused on how LLM applications get attacked, and how to build them so they hold up.',
  bio: [
    'Security engineer with a full-stack developer’s habits: I build the product, then I try to break it, then I fix what I found.',
    'Focused on AI and LLM security. I run a hands-on lab for prompt injection testing and I’m studying AI & ML at IIT Madras.',
    '2+ years of penetration testing, security tooling and full-stack work across fintech, healthcare and e-commerce.',
    'Certified: CompTIA PenTest+, TCM Security PSE, TryHackMe Jr Penetration Tester.',
    'Outside work: CTFs (2nd place in a national event), a talk at NULL Delhi, Seasides and BSides.',
  ],
  github: 'shashwatttttt',
  leetcode: 'tshashwat568',
  links: {
    github: 'https://github.com/shashwatttttt',
    leetcode: 'https://leetcode.com/u/tshashwat568/',
    linkedin: 'https://www.linkedin.com/in/shashwatt-tiwari/',
    email: 'tshashwat568@gmail.com',
    resume: '', // TODO later: put resume.pdf in /public and use '/resume.pdf'
  },
};

export const PROJECTS = [
  { title: 'XploitArena', tags: ['security', 'fullstack'], live: 'https://xploitarena.ai', featured: true,
    stack: ['React', 'NestJS', 'Prisma', 'BullMQ'],
    text: 'Crowdsourced security platform: bug bounty, disclosure programs, a triage console with a CVSS 3.1 calculator, payouts and background jobs.' },
  { title: 'AI Security Lab', tags: ['ai', 'security'], wip: true,
    stack: ['Python', 'Ollama', 'Llama 3.2'],
    text: 'A local lab for hands-on LLM security, built module by module, starting with a deliberately naive chatbot used to study prompt injection.' },
  { title: 'HackersVilla', tags: ['fullstack'], live: 'https://hackersvilla.xyz',
    stack: ['Full-stack', 'Production'],
    text: 'Production platform for a cybersecurity training company, from the public site to the application behind it.' },
  { title: 'ffuf-GUI', tags: ['security', 'frontend'], github: 'https://github.com/shashwatttttt/fuff-gui',
    stack: ['React', 'Open source'],
    text: 'A graphical front end for the ffuf web fuzzer: configure runs and review results visually.' },
  { title: 'Android Red-Team Toolkit', tags: ['security'],
    stack: ['Android', 'Tooling'],
    text: 'A toolkit for Android security testing, published on GitHub.' },
  { title: 'Web Crawling Framework', tags: ['backend'],
    stack: ['Python', 'SQLite'],
    text: 'Breadth-first crawler with robots.txt compliance, retry and backoff, and JSON, CSV and SQLite output.' },
];

export const EXPERIENCE = [
  { role: 'Founder & Lead Engineer', org: 'XploitArena', url: 'https://xploitarena.ai', when: 'Present',
    points: [
      'Sole founder and lead engineer of a crowdsourced security platform: bug bounty, disclosure, private pentests and CTFs.',
      'Built the triage console (CVSS 3.1, duplicate detection, claim and release flows, SLA tracking).',
      'NestJS and Prisma backend with 20+ endpoints, JWT and refresh tokens, payments and bounty payouts.',
      'Production hardening: security headers, rate limiting, structured logging, health checks, Redis and BullMQ jobs.',
    ] },
  { role: 'Application Security Engineer & Full-Stack Developer', org: 'HackersVilla CyberSecurity', url: 'https://hackersvilla.xyz', when: '', // TODO dates
    points: [
      'Built the training platform end to end: site, course catalogue, learner login, certification and internship flows.',
      'Shipped “HV Bot”, an AI assistant that helps learners in Hinglish.',
      'Penetration testing across fintech, healthcare and e-commerce engagements.',
    ] },
  { role: 'Technical Trainer', org: 'upGrad', url: 'https://www.upgrad.com', when: '', // TODO dates
    points: ['Trained and mentored learners, turning complex material into clear, practical guidance.'] },
];

export const WRITEUPS = [
  { title: 'Breaking a naive support bot', text: 'Module 1 of my AI Security Lab: what direct prompt injection does to a deliberately naive chatbot.', url: '' },
  { title: 'Inside a bug bounty triage console', text: 'How XploitArena scores reports with CVSS 3.1, tracks SLAs and flags duplicates.', url: '' },
];
