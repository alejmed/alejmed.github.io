export interface CompanyLink {
  label: string;
  url: string;
}

export interface Role {
  title: string;
  period: string;
  bullets: string[];
}

export interface Job {
  company: string;
  location: string;
  descriptor: string;
  tags: string[];
  link: CompanyLink;
  roles: Role[];
  impact?: string;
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
      {
        title: 'Mobile Lead',
        period: 'Oct 2026 – Present',
        bullets: [
          'Lead engineers, designers and product managers, and set the direction for shipping mobile features.',
          'Run experimentation on mobile features with A/B tests and feature flags.',
        ],
      },
      {
        title: 'Senior Software Engineer',
        period: 'Aug 2022 – Oct 2026',
        bullets: [
          'Led seven engineers (three Android, four iOS) through the <strong>EarnIn Card</strong> launch. Set scope with product and design, then coordinated API changes with backend teams.',
          'Owned <strong>Account Activity</strong> on Android. Defined the ledger API with backend engineers and built the balance view, transaction history, filters and sorting in Jetpack Compose.',
          'Built <strong>MobileAgenticWorkflow</strong>, an AI coding harness adopted by the entire mobile team. It gives any engineer at EarnIn the tools to contribute to Android and iOS.',
          'Turned platform conventions into reusable agent skills. Automated local checks on Android emulators and iOS simulators so engineers could test changes before code review.',
          'Built evals that check whether AI agents follow pull request templates, post reviews in Slack and generate PDFs for feature launches and bug fixes.',
        ],
      },
    ],
    impact:
      'More than 600,000 people joined the EarnIn Card waitlist, and customers made over 1 million Live Pay transactions after launch.',
  },
  {
    company: 'eBay',
    location: 'San Jose, CA',
    descriptor: 'E-Commerce · Buyer Experience',
    tags: ['Java', 'Spring Boot', 'Jenkins', 'Grafana'],
    link: { label: 'ebay.com', url: 'https://www.ebay.com' },
    roles: [
      {
        title: 'Software Developer',
        period: 'Sep 2021 – Aug 2022',
        bullets: [
          'Fixed bugs in eBay’s purchase flows and helped migrate Java services from Spring to Spring Boot.',
          'Updated Jenkins pipelines for the migration and checked rollout metrics against baselines in Grafana.',
        ],
      },
    ],
  },
];

export const currentTitle = jobs[0].roles[0].title;
