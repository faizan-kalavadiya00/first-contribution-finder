import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Bookmark,
  Clock,
  Code2,
  ExternalLink,
  FolderGit2,
  Globe,
  Info,
  Lightbulb,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChecklistPanel } from '../components/ChecklistPanel';
import { MarkdownText } from '../components/MarkdownText';
import { ErrorState, LoadingGrid } from '../components/StatusStates';
import { fetchCuratedIssue, fetchLiveGitHubIssue } from '../lib/api';
import { formatDisplayDate } from '../lib/format';
import type { CuratedIssue, LiveGitHubIssueDetail, SavedFavoriteItem } from '../types/issue';

interface IssueDetailPageProps {
  mode: 'curated' | 'github';
  isSaved: (key: string) => boolean;
  onToggleFavorite: (item: Omit<SavedFavoriteItem, 'savedAt'>) => void;
}

export function IssueDetailPage({ mode, isSaved, onToggleFavorite }: IssueDetailPageProps) {
  const { slug, owner, repo, number } = useParams();

  const [curated, setCurated] = useState<CuratedIssue | null>(null);
  const [liveIssue, setLiveIssue] = useState<LiveGitHubIssueDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadIssue = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (mode === 'curated' && slug) {
        const res = await fetchCuratedIssue(slug);
        setCurated(res.issue);
        setLiveIssue(null);
      } else if (mode === 'github' && owner && repo && number) {
        const res = await fetchLiveGitHubIssue(owner, repo, Number(number));
        setLiveIssue(res.issue);
        setCurated(null);
      } else {
        setError('Invalid issue link.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load issue details.');
    } finally {
      setLoading(false);
    }
  }, [mode, slug, owner, repo, number]);

  useEffect(() => {
    void loadIssue();
  }, [loadIssue]);

  if (loading) {
    return (
      <div className="detail-page">
        <div className="container">
          <Link to="/" className="back-link">
            <ArrowLeft size={16} />
            Back to all issues
          </Link>
          <LoadingGrid count={2} />
        </div>
      </div>
    );
  }

  if (error || (!curated && !liveIssue)) {
    return (
      <div className="detail-page">
        <div className="container">
          <Link to="/" className="back-link">
            <ArrowLeft size={16} />
            Back to all issues
          </Link>
          <ErrorState
            title="Could not open this issue guide"
            message={error ?? 'This issue could not be found.'}
            onRetry={() => void loadIssue()}
          />
        </div>
      </div>
    );
  }

  const issueKey = curated
    ? `curated:${curated.slug}`
    : `github:${liveIssue!.owner}/${liveIssue!.repo}#${liveIssue!.number}`;
  const saved = isSaved(issueKey);

  const title = curated ? curated.title : liveIssue!.title;
  const repoFullName = curated ? curated.repoFullName : liveIssue!.repoFullName;
  const issueUrl = curated ? curated.issueUrl : liveIssue!.issueUrl;
  const repoUrl = curated ? curated.repoUrl : liveIssue!.repoUrl;
  const contributionGuideUrl = curated
    ? curated.contributionGuideUrl
    : liveIssue!.contributionGuideUrl;
  const language = curated ? curated.language : liveIssue!.language;
  const labels = curated ? curated.labels : liveIssue!.labels;
  const projectDescription = curated ? curated.projectDescription : liveIssue!.projectDescription;
  const githubDescription = curated ? curated.githubDescription : liveIssue!.githubDescription;

  function handleSaveClick() {
    onToggleFavorite({
      key: issueKey,
      kind: curated ? 'curated' : 'github',
      title,
      repoFullName,
      language,
      issueUrl,
      routePath: curated
        ? `/issue/${encodeURIComponent(curated.slug)}`
        : `/github/${encodeURIComponent(liveIssue!.owner)}/${encodeURIComponent(liveIssue!.repo)}/${
            liveIssue!.number
          }`,
    });
  }

  return (
    <div className="detail-page">
      <div className="container">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} />
          Back to Issue Finder
        </Link>

        <div className="detail-layout">
          <div className="detail-main">
            {/* Header Panel */}
            <section className="panel">
              <div className="card-top">
                <div className="badge-row">
                  {curated ? (
                    <>
                      <span className="badge badge-curated">
                        <Sparkles size={12} />
                        Curated Beginner Guide
                      </span>
                      <span className={`badge badge-difficulty-${curated.difficulty}`}>
                        {curated.difficulty}
                      </span>
                      <span className="badge badge-neutral">
                        <Clock size={12} />
                        {curated.estimatedTime}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="badge badge-live">
                        <Globe size={12} />
                        Live GitHub Issue #{liveIssue!.number}
                      </span>
                      <span className="badge badge-neutral">Status: {liveIssue!.state}</span>
                    </>
                  )}
                  <span className="badge badge-neutral">
                    <Code2 size={12} />
                    {language}
                  </span>
                </div>

                <button
                  type="button"
                  className={`btn btn-secondary btn-sm`}
                  onClick={handleSaveClick}
                >
                  <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} />
                  {saved ? 'Saved' : 'Save issue'}
                </button>
              </div>

              <div className="card-repo" style={{ marginTop: 12 }}>
                {repoFullName}
              </div>
              <h1 className="detail-title">{title}</h1>

              {labels.length > 0 && (
                <div className="labels-wrap">
                  {labels.map((label) => (
                    <span key={label} className="gh-label">
                      {label}
                    </span>
                  ))}
                </div>
              )}

              <div className="links-row">
                <a href={issueUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  Open Original GitHub Issue
                  <ExternalLink size={15} />
                </a>
                <a href={repoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                  Repository
                  <ExternalLink size={15} />
                </a>
                <a
                  href={contributionGuideUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                >
                  Contribution Guide
                  <ExternalLink size={15} />
                </a>
              </div>
            </section>

            {/* Reminder Banner */}
            <div className="alert-banner alert-warn" style={{ marginBottom: 0 }}>
              <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Double-check before starting:</strong> Issue status, assignees, and project contribution instructions can change at any time.
                {curated
                  ? ` This guide was last checked on ${formatDisplayDate(curated.lastCheckedAt)} (recorded status: ${curated.issueStatus}).`
                  : ` Live snapshot fetched from GitHub (state: ${liveIssue!.state}, assignees: ${liveIssue!.assigneesCount}).`}
              </div>
            </div>

            {/* What the project does */}
            <section className="panel">
              <h2>
                <FolderGit2 size={18} color="var(--brand)" />
                What the project does
              </h2>
              <p style={{ margin: 0, color: 'var(--ink-muted)' }}>{projectDescription}</p>
            </section>

            {/* Plain-language beginner summary */}
            <section className="panel">
              <h2>
                <Lightbulb size={18} color="var(--accent)" />
                Plain-language beginner summary
              </h2>
              {curated ? (
                <MarkdownText text={curated.beginnerSummary} />
              ) : (
                <div style={{ color: 'var(--ink-muted)' }}>
                  <p style={{ marginTop: 0 }}>
                    This is a live issue fetched directly from GitHub, so it does not have a hand-written guide yet. Use the checklist on the right and read the full GitHub description below before making changes.
                  </p>
                  <p style={{ marginBottom: 0, display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.88rem' }}>
                    <Info size={15} />
                    No summary here is generated or attributed to the repository maintainers.
                  </p>
                </div>
              )}
            </section>

            {/* What the issue is asking for (actual GitHub description) */}
            <section className="panel">
              <h2>
                <BookOpen size={18} color="var(--brand)" />
                What the issue is asking for (from GitHub)
              </h2>
              <p style={{ margin: '0 0 12px', fontSize: '0.86rem', color: 'var(--ink-soft)' }}>
                Based on the issue description on{' '}
                <a href={issueUrl} target="_blank" rel="noopener noreferrer">
                  {repoFullName}
                </a>
                :
              </p>
              <div
                style={{
                  padding: '14px 16px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--surface-warm)',
                  border: '1px solid var(--border)',
                }}
              >
                <MarkdownText text={githubDescription} />
              </div>
            </section>

            {/* Suggested skills and setup links */}
            <section className="panel">
              <h2>
                <Wrench size={18} color="var(--brand)" />
                Suggested skills &amp; setup guidance
              </h2>

              {curated ? (
                <>
                  <MarkdownText text={curated.setupGuidance} />
                  {curated.suggestedSkills.length > 0 && (
                    <div className="skills-list">
                      {curated.suggestedSkills.map((skill) => (
                        <span key={skill} className="skill-chip">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <p style={{ margin: '0 0 12px', color: 'var(--ink-muted)' }}>
                    Start by reading the repository’s{' '}
                    <a href={contributionGuideUrl} target="_blank" rel="noopener noreferrer">
                      contribution documentation
                    </a>{' '}
                    and README to check required runtimes, package managers, and test commands.
                  </p>
                  <div className="skills-list">
                    <span className="skill-chip">{language}</span>
                    <span className="skill-chip">Git &amp; Pull Requests</span>
                    {liveIssue!.topics.map((topic) => (
                      <span key={topic} className="skill-chip">
                        {topic}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </section>
          </div>

          <ChecklistPanel issueKey={issueKey} />
        </div>
      </div>
    </div>
  );
}
