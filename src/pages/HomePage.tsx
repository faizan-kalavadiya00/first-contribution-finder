import {
  AlertCircle,
  ArrowDown,
  Bookmark,
  CheckCircle2,
  Database,
  ExternalLink,
  Globe,
  Info,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { HowItWorks } from '../components/HowItWorks';
import { IssueCard } from '../components/IssueCard';
import { IssueFilters } from '../components/IssueFilters';
import { EmptyState, ErrorState, LoadingGrid } from '../components/StatusStates';
import { ApiClientError, fetchCuratedIssues, searchLiveGitHubIssues } from '../lib/api';
import { formatDisplayDate } from '../lib/format';
import type {
  CuratedIssue,
  LiveGitHubIssueSummary,
  RateLimitInfo,
  SavedFavoriteItem,
} from '../types/issue';

type FinderMode = 'curated' | 'github' | 'saved';

interface HomePageProps {
  favorites: SavedFavoriteItem[];
  onToggleFavorite: (item: Omit<SavedFavoriteItem, 'savedAt'>) => void;
}

export function HomePage({ favorites, onToggleFavorite }: HomePageProps) {
  const location = useLocation();
  const [mode, setMode] = useState<FinderMode>('curated');

  // Shared filter controls
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [language, setLanguage] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [estimatedTime, setEstimatedTime] = useState('all');
  const [githubLabel, setGithubLabel] = useState('good first issue');
  const [githubPage, setGithubPage] = useState(1);

  // Curated state
  const [curatedIssues, setCuratedIssues] = useState<CuratedIssue[]>([]);
  const [availableLanguages, setAvailableLanguages] = useState<string[]>([]);
  const [curatedLoading, setCuratedLoading] = useState(true);
  const [curatedError, setCuratedError] = useState<string | null>(null);

  // Live GitHub state
  const [githubIssues, setGithubIssues] = useState<LiveGitHubIssueSummary[]>([]);
  const [githubTotal, setGithubTotal] = useState(0);
  const [githubCached, setGithubCached] = useState(false);
  const [githubRateLimit, setGithubRateLimit] = useState<RateLimitInfo | null>(null);
  const [githubLoading, setGithubLoading] = useState(false);
  const [githubError, setGithubError] = useState<string | null>(null);
  const [githubHasLoadedOnce, setGithubHasLoadedOnce] = useState(false);

  // Switch to Saved tab when clicking #saved anchor in Header
  useEffect(() => {
    if (location.hash === '#saved') {
      setMode('saved');
      const el = document.getElementById('finder');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash]);

  // Debounce search query (longer debounce for GitHub API protection)
  useEffect(() => {
    const delay = mode === 'github' ? 480 : 220;
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput);
      setGithubPage(1);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [searchInput, mode]);

  const loadCurated = useCallback(async () => {
    setCuratedLoading(true);
    setCuratedError(null);
    try {
      const res = await fetchCuratedIssues({
        q: debouncedQuery,
        language,
        difficulty,
        time: estimatedTime,
      });
      setCuratedIssues(res.issues);
      if (res.languages.length > 0) {
        setAvailableLanguages(res.languages);
      }
    } catch (err) {
      setCuratedError(
        err instanceof Error ? err.message : 'Could not load curated issues from the database.'
      );
    } finally {
      setCuratedLoading(false);
    }
  }, [debouncedQuery, language, difficulty, estimatedTime]);

  useEffect(() => {
    if (mode === 'curated') {
      void loadCurated();
    }
  }, [mode, loadCurated]);

  const loadGitHub = useCallback(async () => {
    setGithubLoading(true);
    setGithubError(null);
    try {
      const res = await searchLiveGitHubIssues({
        q: debouncedQuery,
        language,
        label: githubLabel,
        page: githubPage,
      });
      setGithubIssues(res.items);
      setGithubTotal(res.totalCount);
      setGithubCached(res.cached);
      setGithubRateLimit(res.rateLimit);
      setGithubHasLoadedOnce(true);
    } catch (err) {
      if (err instanceof ApiClientError && err.rateLimit) {
        setGithubRateLimit(err.rateLimit);
      }
      setGithubError(
        err instanceof Error ? err.message : 'Unable to search live GitHub issues right now.'
      );
      setGithubHasLoadedOnce(true);
    } finally {
      setGithubLoading(false);
    }
  }, [debouncedQuery, language, githubLabel, githubPage]);

  useEffect(() => {
    if (mode === 'github') {
      void loadGitHub();
    }
  }, [mode, loadGitHub]);

  const savedKeys = useMemo(() => new Set(favorites.map((f) => f.key)), [favorites]);

  const filteredFavorites = useMemo(() => {
    return favorites.filter((item) => {
      if (language !== 'all' && item.language.toLowerCase() !== language.toLowerCase()) {
        return false;
      }
      if (debouncedQuery.trim()) {
        const needle = debouncedQuery.trim().toLowerCase();
        return (
          item.title.toLowerCase().includes(needle) ||
          item.repoFullName.toLowerCase().includes(needle) ||
          item.language.toLowerCase().includes(needle)
        );
      }
      return true;
    });
  }, [favorites, language, debouncedQuery]);

  function resetAllFilters() {
    setSearchInput('');
    setDebouncedQuery('');
    setLanguage('all');
    setDifficulty('all');
    setEstimatedTime('all');
    setGithubPage(1);
  }

  return (
    <>
      <section className="hero-section">
        <div className="container">
          <div className="hero-eyebrow">
            <Sparkles size={14} />
            Free, open-access guide for first-time contributors
          </div>
          <h1 className="hero-title">
            Find your first open-source issue—and know exactly how to tackle it.
          </h1>
          <p className="hero-subtitle">
            Browse hand-curated beginner guides or search live open GitHub issues, read plain-language explanations based on real project descriptions, and follow a practical checklist toward your first pull request. No sign-up required.
          </p>
          <div className="hero-actions">
            <a href="#finder" className="btn btn-primary">
              Browse beginner issues
              <ArrowDown size={16} />
            </a>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setMode('github');
                document.getElementById('finder')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <Globe size={16} />
              Search live GitHub issues
            </button>
          </div>
        </div>
      </section>

      <HowItWorks />

      <section id="finder" className="finder-section" aria-labelledby="finder-heading">
        <div className="container">
          <div className="source-tabs" id="saved">
            <div>
              <h2 id="finder-heading" className="section-heading">
                Issue Finder
              </h2>
            </div>

            <div className="tab-group" role="tablist" aria-label="Issue source">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'curated'}
                className={`tab-btn${mode === 'curated' ? ' active' : ''}`}
                onClick={() => setMode('curated')}
              >
                <Database size={15} />
                Curated Guides
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'github'}
                className={`tab-btn${mode === 'github' ? ' active' : ''}`}
                onClick={() => setMode('github')}
              >
                <Globe size={15} />
                Live GitHub Search
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'saved'}
                className={`tab-btn${mode === 'saved' ? ' active' : ''}`}
                onClick={() => setMode('saved')}
              >
                <Bookmark size={15} />
                Saved ({favorites.length})
              </button>
            </div>
          </div>

          {mode === 'curated' && (
            <div className="source-explainer">
              <CheckCircle2 size={16} color="var(--brand)" style={{ flexShrink: 0 }} />
              <span>
                <strong>Hand-curated library:</strong> Each guide below includes a verified GitHub issue, beginner summary, difficulty, time estimate, and setup notes stored in Cloudflare D1.
              </span>
            </div>
          )}

          {mode === 'github' && (
            <div className="source-explainer">
              <Info size={16} color="var(--accent)" style={{ flexShrink: 0 }} />
              <span>
                <strong>Live GitHub results:</strong> Fetched from GitHub’s public API via our server and cached briefly to respect rate limits. Summaries shown here come directly from GitHub issue text—not handwritten guides.
              </span>
            </div>
          )}

          {mode === 'saved' && (
            <div className="source-explainer">
              <Bookmark size={16} color="var(--accent)" style={{ flexShrink: 0 }} />
              <span>
                <strong>Saved on this browser:</strong> Your bookmarked issues and pull-request checklists stay on this device without needing an account.
              </span>
            </div>
          )}

          <IssueFilters
            mode={mode}
            searchQuery={searchInput}
            onSearchChange={setSearchInput}
            language={language}
            onLanguageChange={(val) => {
              setLanguage(val);
              setGithubPage(1);
            }}
            availableLanguages={availableLanguages}
            difficulty={difficulty}
            onDifficultyChange={setDifficulty}
            estimatedTime={estimatedTime}
            onEstimatedTimeChange={setEstimatedTime}
            githubLabel={githubLabel}
            onGithubLabelChange={(val) => {
              setGithubLabel(val);
              setGithubPage(1);
            }}
          />

          {/* CURATED MODE */}
          {mode === 'curated' && (
            <>
              <div className="results-meta">
                <span>
                  {curatedLoading
                    ? 'Loading curated guides...'
                    : `Showing ${curatedIssues.length} curated ${curatedIssues.length === 1 ? 'guide' : 'guides'}`}
                </span>
                {(searchInput || language !== 'all' || difficulty !== 'all' || estimatedTime !== 'all') && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={resetAllFilters}>
                    Clear filters
                  </button>
                )}
              </div>

              {curatedLoading ? (
                <LoadingGrid count={4} />
              ) : curatedError ? (
                <ErrorState
                  title="Could not load curated guides"
                  message={curatedError}
                  onRetry={() => void loadCurated()}
                />
              ) : curatedIssues.length === 0 ? (
                <EmptyState
                  title="No curated guides match those filters"
                  message="Try clearing one of your filters or switch to Live GitHub Search to explore open beginner issues directly on GitHub."
                  actionLabel="Reset filters"
                  onAction={resetAllFilters}
                />
              ) : (
                <div className="cards-grid">
                  {curatedIssues.map((issue) => {
                    const key = `curated:${issue.slug}`;
                    return (
                      <IssueCard
                        key={issue.id}
                        kind="curated"
                        issue={issue}
                        saved={savedKeys.has(key)}
                        onToggleSave={() =>
                          onToggleFavorite({
                            key,
                            kind: 'curated',
                            title: issue.title,
                            repoFullName: issue.repoFullName,
                            language: issue.language,
                            issueUrl: issue.issueUrl,
                            routePath: `/issue/${encodeURIComponent(issue.slug)}`,
                          })
                        }
                      />
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* LIVE GITHUB MODE */}
          {mode === 'github' && (
            <>
              <div className="results-meta">
                <span>
                  {githubLoading
                    ? 'Searching GitHub via backend...'
                    : githubHasLoadedOnce
                      ? `Found ${githubTotal.toLocaleString()} open GitHub issues (page ${githubPage})${
                          githubCached ? ' · Served from cache' : ''
                        }`
                      : 'Ready to search GitHub'}
                </span>
                {githubRateLimit && githubRateLimit.remaining !== null && (
                  <span>
                    GitHub API remaining: {githubRateLimit.remaining}
                    {githubRateLimit.limit ? `/${githubRateLimit.limit}` : ''}
                    {!githubRateLimit.hasServerToken && ' (unauthenticated)'}
                  </span>
                )}
              </div>

              {githubError && (
                <div className="alert-banner alert-warn" role="alert">
                  <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>GitHub Search Notice:</strong> {githubError}
                  </div>
                </div>
              )}

              {githubLoading ? (
                <LoadingGrid count={4} />
              ) : githubError && githubIssues.length === 0 ? (
                <ErrorState
                  title="GitHub search is temporarily unavailable"
                  message={githubError}
                  onRetry={() => void loadGitHub()}
                />
              ) : githubIssues.length === 0 ? (
                <EmptyState
                  title="No live GitHub issues matched"
                  message="Try broader keywords, switch the beginner label (such as help wanted), or set language back to All languages."
                  actionLabel="Reset filters"
                  onAction={resetAllFilters}
                />
              ) : (
                <>
                  <div className="cards-grid">
                    {githubIssues.map((issue) => {
                      const key = `github:${issue.owner}/${issue.repo}#${issue.number}`;
                      return (
                        <IssueCard
                          key={issue.id}
                          kind="github"
                          issue={issue}
                          saved={savedKeys.has(key)}
                          onToggleSave={() =>
                            onToggleFavorite({
                              key,
                              kind: 'github',
                              title: issue.title,
                              repoFullName: issue.repoFullName,
                              language: issue.language,
                              issueUrl: issue.issueUrl,
                              routePath: `/github/${encodeURIComponent(issue.owner)}/${encodeURIComponent(
                                issue.repo
                              )}/${issue.number}`,
                            })
                          }
                        />
                      );
                    })}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      gap: 10,
                      marginTop: 24,
                    }}
                  >
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={githubPage <= 1 || githubLoading}
                      onClick={() => setGithubPage((p) => Math.max(1, p - 1))}
                    >
                      Previous page
                    </button>
                    <span style={{ alignSelf: 'center', fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
                      Page {githubPage}
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={githubIssues.length < 15 || githubPage >= 5 || githubLoading}
                      onClick={() => setGithubPage((p) => p + 1)}
                    >
                      Next page
                    </button>
                  </div>
                </>
              )}
            </>
          )}

          {/* SAVED MODE */}
          {mode === 'saved' && (
            <>
              {favorites.length === 0 ? (
                <EmptyState
                  title="No saved issues yet"
                  message="Click the bookmark button on any curated guide or live GitHub issue to keep a personal shortlist on this device."
                  actionLabel="Browse curated guides"
                  onAction={() => setMode('curated')}
                />
              ) : filteredFavorites.length === 0 ? (
                <EmptyState
                  title="No saved issues match your filter"
                  message="Try clearing your search or language filter to see all saved issues."
                  actionLabel="Reset filters"
                  onAction={resetAllFilters}
                />
              ) : (
                <div className="cards-grid">
                  {filteredFavorites.map((item) => (
                    <article key={item.key} className="issue-card">
                      <div>
                        <div className="card-top">
                          <span className={`badge ${item.kind === 'curated' ? 'badge-curated' : 'badge-live'}`}>
                            {item.kind === 'curated' ? 'Curated Guide' : 'Live GitHub'}
                          </span>
                          <button
                            type="button"
                            className="icon-btn saved"
                            onClick={() => onToggleFavorite(item)}
                            title="Remove from saved"
                            aria-label="Remove from saved"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                        <div className="card-repo" style={{ marginTop: 10 }}>
                          {item.repoFullName}
                        </div>
                        <h3 className="card-title">
                          <Link to={item.routePath}>{item.title}</Link>
                        </h3>
                        <p className="card-summary">
                          Language: {item.language} · Saved on {formatDisplayDate(item.savedAt)}
                        </p>
                      </div>
                      <div className="card-footer">
                        <a
                          href={item.issueUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="meta-item"
                        >
                          GitHub Issue
                          <ExternalLink size={13} />
                        </a>
                        <Link to={item.routePath} className="btn btn-secondary btn-sm">
                          Open guide
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
