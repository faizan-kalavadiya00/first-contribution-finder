export interface ChecklistStep {
  id: string;
  title: string;
  tip: string;
}

export const PR_CHECKLIST_STEPS: readonly ChecklistStep[] = [
  {
    id: 'read-contributing',
    title: 'Read the contribution instructions',
    tip: 'Review CONTRIBUTING.md and README setup notes for branch naming, code style, and commit rules.',
  },
  {
    id: 'confirm-open',
    title: 'Confirm the issue is still open and unclaimed',
    tip: 'Open the GitHub issue thread to verify it is still open and no active pull request already fixes it.',
  },
  {
    id: 'setup-project',
    title: 'Fork, clone, and set up the project locally',
    tip: 'Fork the repository to your GitHub account, clone it locally, install dependencies, and verify it builds.',
  },
  {
    id: 'create-branch',
    title: 'Create a focused working branch',
    tip: 'Switch off the default branch before editing (for example: git checkout -b fix/issue-123).',
  },
  {
    id: 'make-change',
    title: 'Make a focused, minimal change',
    tip: 'Keep edits scoped only to what the issue asks for so maintainers can review your pull request quickly.',
  },
  {
    id: 'run-checks',
    title: 'Run relevant tests, linters, or previews',
    tip: 'Verify existing tests pass and add a test or screenshot if the repository expects one.',
  },
  {
    id: 'open-pr',
    title: 'Open a clear pull request referencing the issue',
    tip: 'Push your branch, describe what you changed and how you tested it, and link the issue (e.g., Fixes #123).',
  },
];
