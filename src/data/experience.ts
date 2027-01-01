export interface CompanyLink {
  label: string;
  url: string;
}

export interface Role {
  title: string;
  period: string;
}

export interface Job {
  company: string;
  location: string;
  descriptor: string;
  tags: string[];
  link: CompanyLink;
  roles: Role[];
  bullets: string[];
}

export const jobs: Job[] = [
  {
    company: 'EarnIn',
    location: 'Palo Alto, CA · Remote',
    descriptor: 'Fintech · Earned Wage Access',
    tags: ['Android', 'iOS', 'Kotlin', 'Swift', 'Jetpack Compose', 'Developer tools'],
    link: {
      label: 'earnin.com',
      url: 'https://www.earnin.com',
    },
    roles: [
      { title: 'Mobile Lead', period: 'Oct 2026 – Present' },
      { title: 'Senior Software Engineer', period: 'Aug 2022 – Oct 2026' },
    ],
    bullets: [
      'Led seven Android and iOS engineers through the EarnIn Card launch. The waitlist reached 600K+ signups and customers made 1M+ Live Pay transactions after launch.',
      'Built MobileAgenticWorkflow, a shared AI harness for anyone contributing to Android or iOS at EarnIn. The entire mobile team adopted it.',
      'Turned mobile engineering practices into reusable agent skills with persistent project context, local CI checks and automated tests on Android emulators and iOS simulators.',
      'Added evals to check that models follow pull request templates, post reviews in Slack and generate review PDFs for feature launches and bug fixes.',
      'Owned Account Activity on Android. Defined the ledger API contract with backend engineers and built the balance view, transaction filters and sorting in Jetpack Compose.',
    ],
  },
  {
    company: 'eBay',
    location: 'San Jose, CA',
    descriptor: 'E-Commerce · Buyer Experience',
    tags: ['Java', 'Spring Boot', 'Jenkins', 'Grafana'],
    link: { label: 'ebay.com', url: 'https://www.ebay.com' },
    roles: [{ title: 'Software Developer', period: 'Sep 2021 – Aug 2022' }],
    bullets: [
      'Fixed backend bugs in the purchase flows used by eBay buyers.',
      'Helped migrate backend services from Spring to Spring Boot.',
      'Updated Jenkins jobs for the migration and used Grafana to compare rollout metrics with their baselines.',
    ],
  },
];

export const currentTitle = jobs[0].roles[0].title;
