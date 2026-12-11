import { Search } from 'lucide-react';

interface IssueFiltersProps {
  mode: 'curated' | 'github' | 'saved';
  searchQuery: string;
  onSearchChange: (value: string) => void;
  language: string;
  onLanguageChange: (value: string) => void;
  availableLanguages: string[];
  difficulty: string;
  onDifficultyChange: (value: string) => void;
  estimatedTime: string;
  onEstimatedTimeChange: (value: string) => void;
  githubLabel: string;
  onGithubLabelChange: (value: string) => void;
}

const GITHUB_LANGUAGES = [
  'TypeScript',
  'JavaScript',
  'Python',
  'Go',
  'Rust',
  'Java',
  'C#',
  'HTML',
  'CSS',
  'Markdown',
];

export function IssueFilters({
  mode,
  searchQuery,
  onSearchChange,
  language,
  onLanguageChange,
  availableLanguages,
  difficulty,
  onDifficultyChange,
  estimatedTime,
  onEstimatedTimeChange,
  githubLabel,
  onGithubLabelChange,
}: IssueFiltersProps) {
  const languageOptions =
    mode === 'github'
      ? GITHUB_LANGUAGES
      : availableLanguages.length > 0
        ? availableLanguages
        : ['TypeScript', 'JavaScript', 'Python', 'Next.js', 'Markdown'];

  return (
    <div className="filter-bar" role="search" aria-label="Filter open-source issues">
      <div className="field-group">
        <label htmlFor="issue-search" className="field-label">
          Search keywords
        </label>
        <div className="input-wrap">
          <Search size={16} className="input-icon" aria-hidden="true" />
          <input
            id="issue-search"
            type="search"
            className="input with-icon"
            placeholder={
              mode === 'github'
                ? 'e.g. docs, accessibility, cli, tests...'
                : 'Search title, repository, or topic...'
            }
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      <div className="field-group">
        <label htmlFor="language-filter" className="field-label">
          Language / Framework
        </label>
        <select
          id="language-filter"
          className="select"
          value={language}
          onChange={(e) => onLanguageChange(e.target.value)}
        >
          <option value="all">All languages</option>
          {languageOptions.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>
      </div>

      {mode === 'curated' ? (
        <>
          <div className="field-group">
            <label htmlFor="difficulty-filter" className="field-label">
              Difficulty
            </label>
            <select
              id="difficulty-filter"
              className="select"
              value={difficulty}
              onChange={(e) => onDifficultyChange(e.target.value)}
            >
              <option value="all">All levels</option>
              <option value="Starter">Starter</option>
              <option value="Easy">Easy</option>
              <option value="Moderate">Moderate</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="time-filter" className="field-label">
              Estimated time
            </label>
            <select
              id="time-filter"
              className="select"
              value={estimatedTime}
              onChange={(e) => onEstimatedTimeChange(e.target.value)}
            >
              <option value="all">Any duration</option>
              <option value="< 1 hour">&lt; 1 hour</option>
              <option value="1-2 hours">1-2 hours</option>
              <option value="2-4 hours">2-4 hours</option>
              <option value="Half day">Half day</option>
            </select>
          </div>
        </>
      ) : mode === 'github' ? (
        <div className="field-group">
          <label htmlFor="label-filter" className="field-label">
            GitHub label
          </label>
          <select
            id="label-filter"
            className="select"
            value={githubLabel}
            onChange={(e) => onGithubLabelChange(e.target.value)}
          >
            <option value="good first issue">good first issue</option>
            <option value="first-timers-only">first-timers-only</option>
            <option value="help wanted">help wanted</option>
          </select>
        </div>
      ) : (
        <div className="field-group">
          <span className="field-label">Device storage</span>
          <div style={{ padding: '9px 0', fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
            Saved in this browser only
          </div>
        </div>
      )}
    </div>
  );
}
