const STEPS = [
  {
    number: '1',
    title: 'Find a realistic issue',
    description:
      'Filter curated beginner guides by language, difficulty, and time estimate, or search live open GitHub issues.',
  },
  {
    number: '2',
    title: 'Understand what it asks',
    description:
      'Read the real GitHub description alongside a plain-language summary, suggested skills, and setup notes.',
  },
  {
    number: '3',
    title: 'Confirm it is still open',
    description:
      'Click through to GitHub to make sure nobody already opened a PR and read the project’s CONTRIBUTING guide.',
  },
  {
    number: '4',
    title: 'Follow the PR checklist',
    description:
      'Track your steps from local setup to opening a focused pull request — saved automatically in your browser.',
  },
];

export function HowItWorks() {
  return (
    <section className="how-section" aria-labelledby="how-it-works-heading">
      <div className="container">
        <h2 id="how-it-works-heading" className="section-heading">
          How it works
        </h2>
        <p className="section-lead">
          A calm, step-by-step path from browsing an issue to opening your first pull request.
        </p>
        <div className="steps-grid">
          {STEPS.map((step) => (
            <article key={step.number} className="step-card">
              <div className="step-number">{step.number}</div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
