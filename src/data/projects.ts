export const projects = [
  {
    id: 'earnin-card',
    name: 'EarnIn Card',
    role: 'Cross-platform lead',
    tags: ['Android', 'iOS', 'Kotlin', 'Swift'],
    description:
      'I led three Android and four iOS engineers through the launch of EarnIn Card. I set the scope and timeline with product and design, then worked with backend engineers on the APIs both apps needed.',
    outcome:
      'More than 600,000 people joined the waitlist. After launch, customers made over a million Live Pay transactions.',
  },
  {
    id: 'account-activity',
    name: 'Account Activity',
    role: 'Android owner',
    tags: ['Kotlin', 'Jetpack Compose', 'API design'],
    description:
      'I owned Account Activity on Android, from the ledger API to the transaction history. Customers can check their balance, then filter and sort their transactions.',
    outcome:
      'I wrote the technical design and worked with backend engineers to define the API contract. I built the balance view, filters and transaction list in Jetpack Compose.',
  },
  {
    id: 'ai-workflow',
    name: 'MobileAgenticWorkflow',
    tab: 'Agent harness',
    role: 'Architect',
    tags: ['Agent skills', 'Local CI', 'Device automation'],
    description:
      'I built a harness that turns our Android and iOS engineering practices into reusable skills for AI coding agents. Anyone at EarnIn who contributes to mobile gets the same tools our mobile engineers use every day.',
    outcome:
      'The entire mobile team adopted the harness. Engineers use it to follow platform conventions, run checks locally and prepare changes for review. Its evals check that agents follow our pull request and review practices.',
  },
];
