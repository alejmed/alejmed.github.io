export interface Skill {
  name: string;
  /** What the tool is for, when its name doesn't say. */
  note?: string;
  /** File in public/skills. Tools without a usable logo get a plain line icon instead. */
  logo: string;
}

export interface SkillGroup {
  category: string;
  description: string;
  icon: string;
  skills: Skill[];
}

export const skillGroups: SkillGroup[] = [
  {
    category: 'Mobile',
    description: 'I build Android apps and lead feature launches across Android and iOS.',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="18" r="1" fill="currentColor" stroke="none"/></svg>`,
    skills: [
      { name: 'Kotlin', logo: 'kotlin' },
      { name: 'Jetpack Compose', logo: 'jetpack-compose' },
      { name: 'Android SDK', logo: 'android' },
      { name: 'MVVM', logo: 'mvvm' },
      { name: 'Dagger', logo: 'dagger' },
      { name: 'Swift', logo: 'swift' },
    ],
  },
  {
    category: 'Experimentation',
    description: 'I run A/B tests and use feature flags to control who sees a new feature.',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v7L4 19a1.3 1.3 0 0 0 1.1 2h13.8a1.3 1.3 0 0 0 1.1-2l-6-9V3M8 14h8"/></svg>`,
    skills: [
      { name: 'Optimizely', note: 'A/B testing', logo: 'optimizely' },
      { name: 'Firebase Remote Config', note: 'feature flags', logo: 'firebase' },
    ],
  },
  {
    category: 'Product analytics',
    description: 'I measure feature adoption and compare usage across test groups.',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
    skills: [
      { name: 'Amplitude', logo: 'amplitude' },
      { name: 'Databricks', logo: 'databricks' },
    ],
  },
  {
    category: 'App reliability',
    description: 'I use crash reports to identify which app versions and devices are affected.',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h5l3-9 4 18 3-9h5"/></svg>`,
    skills: [
      { name: 'Firebase Crashlytics', note: 'crash reporting', logo: 'firebase' },
      { name: 'Datadog', logo: 'datadog' },
    ],
  },
  {
    category: 'AI developer tools',
    description: 'I build reusable agent skills for mobile development, testing and code review.',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    skills: [
      { name: 'Claude', logo: 'claude' },
      { name: 'Grok Build', logo: 'grok' },
      { name: 'Codex', logo: 'codex' },
      { name: 'Fireworks', logo: 'fireworks' },
    ],
  },
  {
    category: 'Testing',
    description: 'I write unit tests and automate UI tests on emulators and simulators.',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`,
    skills: [
      { name: 'JUnit', logo: 'junit' },
      { name: 'MockK', logo: 'mockk' },
      { name: 'Espresso', logo: 'espresso' },
      { name: 'Device automation', logo: 'device-automation' },
    ],
  },
  {
    category: 'CI/CD',
    description: 'I automate builds and run checks locally and in CI.',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></svg>`,
    skills: [
      { name: 'Local CI', logo: 'local-ci' },
      { name: 'Jenkins', logo: 'jenkins' },
      { name: 'Git', logo: 'git' },
      { name: 'GitHub Actions', logo: 'github-actions' },
    ],
  },
];

/** A group as plain text, for the résumé. */
export const skillText = (group: SkillGroup) =>
  group.skills.map(({ name, note }) => (note ? `${name} (${note})` : name)).join(', ');
