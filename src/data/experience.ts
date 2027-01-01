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
}

export const jobs: Job[] = [
  {
    company: 'EarnIn',
    location: 'Palo Alto, CA · Remote',
    descriptor: 'Fintech · Earned Wage Access',
    tags: ['Android', 'iOS', 'Kotlin', 'Swift', 'Jetpack Compose'],
    link: {
      label: 'earnin.com',
      url: 'https://www.earnin.com',
    },
    roles: [
      {
        title: 'Senior Software Engineer',
        period: 'Aug 2022 – Present',
        bullets: [
          '<strong>EarnIn Card:</strong> Led three Android and four iOS engineers through launch. More than 600K people joined the waitlist, and Live Pay processed over 1M transactions after launch.',
          '<strong>Account Activity:</strong> Owned the Android transaction history, from the ledger API contract and engineering design to the Jetpack Compose interface.',
          '<strong>AI Mobile Lead:</strong> Built an AI-assisted workflow with persistent context, local CI checks and automated emulator and simulator runs. The entire mobile team adopted it.',
          '<strong>Cross-Team Alignment:</strong> Set release scope and timelines with product and design, and defined API contracts with backend teams.',
        ],
      },
    ],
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
          'Identified and resolved backend bugs across high-traffic Buyer Experience purchase flows.',
          'Assisted migration of legacy Spring services to Spring Boot, modernizing backend architecture.',
          'Updated and validated Jenkins CI/CD job configurations to ensure correct pipeline behavior post-migration.',
          'Monitored Grafana dashboards during rollouts to verify metrics aligned with expected baselines.',
        ],
      },
    ],
  },
];
