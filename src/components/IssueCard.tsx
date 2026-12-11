import { ArrowRight, Bookmark, Clock, Code2, Globe, MessageSquare, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDisplayDate, formatRelativeDate } from '../lib/format';
import type { CuratedIssue, LiveGitHubIssueSummary } from '../types/issue';

interface CuratedCardProps {
  kind: 'curated';
  issue: CuratedIssue;
  saved: boolean;
  onToggleSave: () => void;
}

interface GitHubCardProps {
  kind: 'github';
  issue: LiveGitHubIssueSummary;
  saved: boolean;
  onToggleSave: () => void;
}

type IssueCardProps = CuratedCardProps | GitHubCardProps;

export function IssueCard(props: IssueCardProps) {
  const { kind, issue, saved, onToggleSave } = props;
  const detailPath =
    kind === 'curated'
      ? `/issue/${encodeURIComponent(issue.slug)}`
      : `/github/${encodeURIComponent(issue.owner)}/${encodeURIComponent(issue.repo)}/${issue.number}`;

  return (
    <article className="issue-card">
      <div>
        <div className="card-top">
          <div className="badge-row">
            {kind === 'curated' ? (
              <>
                <span className="badge badge-curated">
                  <Sparkles size={12} />
                  Curated Guide
                </span>
                <span className={`badge badge-difficulty-${issue.difficulty}`}>{issue.difficulty}</span>
                <span className="badge badge-neutral">
                  <Clock size={12} />
                  {issue.estimatedTime}
                </span>
              </>
            ) : (
              <>
                <span className="badge badge-live">
                  <Globe size={12} />
                  Live GitHub
                </span>
                <span className="badge badge-neutral">#{issue.number}</span>
                {issue.assigneesCount === 0 && (
                  <span className="badge badge-difficulty-Starter">Unassigned</span>
                )}
              </>
            )}
          </div>

          <button
            type="button"
            className={`icon-btn${saved ? ' saved' : ''}`}
            onClick={onToggleSave}
            aria-label={saved ? 'Remove from saved issues' : 'Save issue to this browser'}
            aria-pressed={saved}
            title={saved ? 'Saved on this device' : 'Save for later'}
          >
            <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="card-repo" style={{ marginTop: 10 }}>
          {issue.repoFullName}
        </div>

        <h3 className="card-title">
          <Link to={detailPath}>{issue.title}</Link>
        </h3>

        <p className="card-summary">
          {kind === 'curated' ? issue.beginnerSummary.replace(/`/g, '') : issue.excerpt}
        </p>

        {issue.labels.length > 0 && (
          <div className="labels-wrap" style={{ marginTop: 12 }}>
            {issue.labels.slice(0, 4).map((label) => (
              <span key={label} className="gh-label">
                {label}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="card-footer">
        <div className="card-meta-inline">
          <span className="meta-item">
            <Code2 size={14} />
            {issue.language}
          </span>
          {kind === 'curated' ? (
            <span title={`Checked on ${issue.lastCheckedAt}`}>
              Checked {formatDisplayDate(issue.lastCheckedAt)} · {formatRelativeDate(issue.issueUpdatedAt)}
            </span>
          ) : (
            <>
              <span className="meta-item">
                <MessageSquare size={14} />
                {issue.comments} comments
              </span>
              <span>{formatRelativeDate(issue.updatedAt)}</span>
            </>
          )}
        </div>

        <Link to={detailPath} className="btn btn-secondary btn-sm">
          Open guide
          <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}
