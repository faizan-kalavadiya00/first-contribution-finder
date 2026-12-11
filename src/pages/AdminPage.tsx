import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  KeyRound,
  Lock,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import React, { useState } from 'react';
import {
  adminCreateCuratedIssue,
  adminDeleteCuratedIssue,
  adminListCuratedIssues,
  adminLookupGitHubIssue,
  adminUpdateCuratedIssue,
  verifyAdminKey,
} from '../lib/api';
import { formatDisplayDate } from '../lib/format';
import type { CuratedIssue, CuratedIssueFormValues, Difficulty, EstimatedTime, IssueStatus } from '../types/issue';

function createEmptyForm(): CuratedIssueFormValues {
  const today = new Date().toISOString().slice(0, 10);
  return {
    title: '',
    issueUrl: '',
    repoUrl: '',
    repoFullName: '',
    projectDescription: '',
    language: 'TypeScript',
    difficulty: 'Easy',
    estimatedTime: '1-2 hours',
    labels: 'good first issue',
    githubDescription: '',
    beginnerSummary: '',
    setupGuidance: '',
    suggestedSkills: '',
    contributionGuideUrl: '',
    issueStatus: 'open',
    lastCheckedAt: today,
    issueUpdatedAt: new Date().toISOString(),
  };
}

function issueToForm(issue: CuratedIssue): CuratedIssueFormValues {
  return {
    title: issue.title,
    issueUrl: issue.issueUrl,
    repoUrl: issue.repoUrl,
    repoFullName: issue.repoFullName,
    projectDescription: issue.projectDescription,
    language: issue.language,
    difficulty: issue.difficulty,
    estimatedTime: issue.estimatedTime,
    labels: issue.labels.join(', '),
    githubDescription: issue.githubDescription,
    beginnerSummary: issue.beginnerSummary,
    setupGuidance: issue.setupGuidance,
    suggestedSkills: issue.suggestedSkills.join(', '),
    contributionGuideUrl: issue.contributionGuideUrl,
    issueStatus: issue.issueStatus,
    lastCheckedAt: issue.lastCheckedAt,
    issueUpdatedAt: issue.issueUpdatedAt,
  };
}

export function AdminPage() {
  // Kept strictly in React memory; never written to localStorage, sessionStorage, or URL.
  const [adminKey, setAdminKey] = useState('');
  const [keyInput, setKeyInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [issues, setIssues] = useState<CuratedIssue[]>([]);
  const [loadingList, setLoadingList] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<CuratedIssueFormValues>(createEmptyForm);
  const [lookupBusy, setLookupBusy] = useState(false);
  const [saveBusy, setSaveBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  async function loadAdminList(keyToUse: string) {
    setLoadingList(true);
    try {
      const res = await adminListCuratedIssues(keyToUse);
      setIssues(res.issues);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to load curated issues.',
      });
    } finally {
      setLoadingList(false);
    }
  }

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = keyInput.trim();
    if (!trimmed) {
      setAuthError('Please enter your admin key.');
      return;
    }
    setAuthBusy(true);
    setAuthError(null);
    try {
      await verifyAdminKey(trimmed);
      setAdminKey(trimmed);
      setKeyInput('');
      setUnlocked(true);
      await loadAdminList(trimmed);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to verify admin key.');
    } finally {
      setAuthBusy(false);
    }
  }

  function handleLock() {
    setAdminKey('');
    setUnlocked(false);
    setIssues([]);
    setEditingId(null);
    setForm(createEmptyForm());
    setFeedback(null);
    setAuthError(null);
  }

  async function handlePrefillFromGitHub() {
    if (!form.issueUrl.trim()) {
      setFeedback({ type: 'error', message: 'Enter a GitHub issue URL first to fetch its details.' });
      return;
    }
    setLookupBusy(true);
    setFeedback(null);
    try {
      const res = await adminLookupGitHubIssue(adminKey, form.issueUrl.trim());
      const gh = res.issue;
      setForm((prev) => ({
        ...prev,
        title: gh.title,
        issueUrl: gh.issueUrl,
        repoUrl: gh.repoUrl,
        repoFullName: gh.repoFullName,
        projectDescription: gh.projectDescription,
        language: gh.language || prev.language,
        labels: gh.labels.join(', '),
        githubDescription: gh.githubDescription,
        contributionGuideUrl: gh.contributionGuideUrl,
        issueStatus: gh.state === 'open' ? 'open' : 'closed',
        lastCheckedAt: res.today,
        issueUpdatedAt: gh.updatedAt,
      }));
      setFeedback({
        type: 'success',
        message: 'Fetched real issue data from GitHub. Add your beginner summary and setup notes, then save.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not fetch GitHub issue metadata.',
      });
    } finally {
      setLookupBusy(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaveBusy(true);
    setFeedback(null);
    try {
      if (editingId !== null) {
        const res = await adminUpdateCuratedIssue(adminKey, editingId, form);
        setFeedback({ type: 'success', message: res.message });
        setEditingId(null);
      } else {
        const res = await adminCreateCuratedIssue(adminKey, form);
        setFeedback({ type: 'success', message: res.message });
      }
      setForm(createEmptyForm());
      await loadAdminList(adminKey);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not save curated guide.',
      });
    } finally {
      setSaveBusy(false);
    }
  }

  async function handleDelete(id: number) {
    setFeedback(null);
    try {
      const res = await adminDeleteCuratedIssue(adminKey, id);
      setConfirmDeleteId(null);
      if (editingId === id) {
        setEditingId(null);
        setForm(createEmptyForm());
      }
      setFeedback({ type: 'success', message: res.message });
      await loadAdminList(adminKey);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to delete curated guide.',
      });
    }
  }

  if (!unlocked) {
    return (
      <div className="admin-page">
        <div className="container" style={{ maxWidth: 520 }}>
          <section className="panel">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <span className="brand-mark" style={{ width: 34, height: 34 }}>
                <KeyRound size={17} />
              </span>
              <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
                Curator Admin
              </h1>
            </div>
            <p style={{ margin: '0 0 18px', color: 'var(--ink-muted)' }}>
              Enter your server <code>ADMIN_KEY</code> to add, edit, or remove curated issue guides in Cloudflare D1. The key stays in memory only and is cleared when you lock or refresh.
            </p>

            {authError && (
              <div className="alert-banner alert-error" role="alert">
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleUnlock} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field-group">
                <label htmlFor="admin-key-input" className="field-label">
                  Admin Secret Key
                </label>
                <input
                  id="admin-key-input"
                  type="password"
                  className="input"
                  autoComplete="off"
                  placeholder="Enter server ADMIN_KEY..."
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={authBusy}>
                {authBusy ? 'Verifying...' : 'Unlock Admin'}
              </button>
            </form>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="container">
        <div className="admin-header">
          <div>
            <h1 className="section-heading" style={{ fontSize: '1.75rem' }}>
              Curated Issue Library Admin
            </h1>
            <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
              Manage beginner-friendly guides stored in Cloudflare D1.
            </p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={handleLock}>
            <Lock size={15} />
            Lock Admin
          </button>
        </div>

        {feedback && (
          <div
            className={`alert-banner ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}
            role="status"
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            ) : (
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        <div className="admin-grid">
          {/* Form Panel */}
          <section className="panel">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <h2 style={{ margin: 0 }}>
                {editingId !== null ? <Edit3 size={18} /> : <Plus size={18} />}
                {editingId !== null ? `Edit curated guide #${editingId}` : 'Add curated guide'}
              </h2>
              {editingId !== null && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setEditingId(null);
                    setForm(createEmptyForm());
                  }}
                >
                  Cancel edit
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="form-grid">
              <div className="field-group form-span-2">
                <label htmlFor="issueUrl" className="field-label">
                  GitHub Issue URL *
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    id="issueUrl"
                    type="url"
                    required
                    className="input"
                    placeholder="https://github.com/owner/repo/issues/123"
                    value={form.issueUrl}
                    onChange={(e) => setForm({ ...form, issueUrl: e.target.value })}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ whiteSpace: 'nowrap' }}
                    onClick={() => void handlePrefillFromGitHub()}
                    disabled={lookupBusy}
                  >
                    <Sparkles size={14} />
                    {lookupBusy ? 'Fetching...' : 'Prefill'}
                  </button>
                </div>
              </div>

              <div className="field-group form-span-2">
                <label htmlFor="title" className="field-label">
                  Issue Title *
                </label>
                <input
                  id="title"
                  type="text"
                  required
                  className="input"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label htmlFor="repoUrl" className="field-label">
                  Repository URL *
                </label>
                <input
                  id="repoUrl"
                  type="url"
                  required
                  className="input"
                  placeholder="https://github.com/owner/repo"
                  value={form.repoUrl}
                  onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label htmlFor="contributionGuideUrl" className="field-label">
                  Contribution Guide URL *
                </label>
                <input
                  id="contributionGuideUrl"
                  type="url"
                  required
                  className="input"
                  placeholder="https://github.com/owner/repo/blob/main/CONTRIBUTING.md"
                  value={form.contributionGuideUrl}
                  onChange={(e) => setForm({ ...form, contributionGuideUrl: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label htmlFor="language" className="field-label">
                  Language / Framework *
                </label>
                <input
                  id="language"
                  type="text"
                  required
                  className="input"
                  value={form.language}
                  onChange={(e) => setForm({ ...form, language: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label htmlFor="difficulty" className="field-label">
                  Difficulty *
                </label>
                <select
                  id="difficulty"
                  className="select"
                  value={form.difficulty}
                  onChange={(e) => setForm({ ...form, difficulty: e.target.value as Difficulty })}
                >
                  <option value="Starter">Starter</option>
                  <option value="Easy">Easy</option>
                  <option value="Moderate">Moderate</option>
                </select>
              </div>

              <div className="field-group">
                <label htmlFor="estimatedTime" className="field-label">
                  Estimated Time *
                </label>
                <select
                  id="estimatedTime"
                  className="select"
                  value={form.estimatedTime}
                  onChange={(e) => setForm({ ...form, estimatedTime: e.target.value as EstimatedTime })}
                >
                  <option value="< 1 hour">&lt; 1 hour</option>
                  <option value="1-2 hours">1-2 hours</option>
                  <option value="2-4 hours">2-4 hours</option>
                  <option value="Half day">Half day</option>
                </select>
              </div>

              <div className="field-group">
                <label htmlFor="issueStatus" className="field-label">
                  Issue Status *
                </label>
                <select
                  id="issueStatus"
                  className="select"
                  value={form.issueStatus}
                  onChange={(e) => setForm({ ...form, issueStatus: e.target.value as IssueStatus })}
                >
                  <option value="open">open</option>
                  <option value="needs-recheck">needs-recheck</option>
                  <option value="closed">closed</option>
                </select>
              </div>

              <div className="field-group">
                <label htmlFor="lastCheckedAt" className="field-label">
                  Last Checked Date *
                </label>
                <input
                  id="lastCheckedAt"
                  type="date"
                  required
                  className="input"
                  value={form.lastCheckedAt}
                  onChange={(e) => setForm({ ...form, lastCheckedAt: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label htmlFor="labels" className="field-label">
                  Labels (comma-separated)
                </label>
                <input
                  id="labels"
                  type="text"
                  className="input"
                  placeholder="good first issue, documentation"
                  value={form.labels}
                  onChange={(e) => setForm({ ...form, labels: e.target.value })}
                />
              </div>

              <div className="field-group form-span-2">
                <label htmlFor="projectDescription" className="field-label">
                  What the Project Does *
                </label>
                <textarea
                  id="projectDescription"
                  required
                  className="textarea"
                  style={{ minHeight: 72 }}
                  value={form.projectDescription}
                  onChange={(e) => setForm({ ...form, projectDescription: e.target.value })}
                />
              </div>

              <div className="field-group form-span-2">
                <label htmlFor="githubDescription" className="field-label">
                  Actual GitHub Issue Description *
                </label>
                <textarea
                  id="githubDescription"
                  required
                  className="textarea"
                  value={form.githubDescription}
                  onChange={(e) => setForm({ ...form, githubDescription: e.target.value })}
                />
              </div>

              <div className="field-group form-span-2">
                <label htmlFor="beginnerSummary" className="field-label">
                  Plain-Language Beginner Summary *
                </label>
                <textarea
                  id="beginnerSummary"
                  required
                  className="textarea"
                  style={{ minHeight: 84 }}
                  value={form.beginnerSummary}
                  onChange={(e) => setForm({ ...form, beginnerSummary: e.target.value })}
                />
              </div>

              <div className="field-group form-span-2">
                <label htmlFor="setupGuidance" className="field-label">
                  Setup Guidance *
                </label>
                <textarea
                  id="setupGuidance"
                  required
                  className="textarea"
                  style={{ minHeight: 84 }}
                  value={form.setupGuidance}
                  onChange={(e) => setForm({ ...form, setupGuidance: e.target.value })}
                />
              </div>

              <div className="field-group form-span-2">
                <label htmlFor="suggestedSkills" className="field-label">
                  Suggested Skills (comma-separated)
                </label>
                <input
                  id="suggestedSkills"
                  type="text"
                  className="input"
                  placeholder="TypeScript, Unit Testing, Git"
                  value={form.suggestedSkills}
                  onChange={(e) => setForm({ ...form, suggestedSkills: e.target.value })}
                />
              </div>

              <div className="form-span-2" style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="submit" className="btn btn-primary" disabled={saveBusy}>
                  {saveBusy
                    ? 'Saving...'
                    : editingId !== null
                      ? 'Update curated guide'
                      : 'Add curated guide'}
                </button>
              </div>
            </form>
          </section>

          {/* Existing Curated List */}
          <section className="panel">
            <h2 style={{ marginBottom: 14 }}>Stored Curated Guides ({issues.length})</h2>
            {loadingList ? (
              <p style={{ color: 'var(--ink-muted)' }}>Loading D1 records...</p>
            ) : issues.length === 0 ? (
              <p style={{ color: 'var(--ink-muted)' }}>No curated guides in D1 yet.</p>
            ) : (
              <div className="admin-list">
                {issues.map((item) => (
                  <div key={item.id} className="admin-row">
                    <div className="badge-row" style={{ marginBottom: 6 }}>
                      <span className="badge badge-neutral">{item.language}</span>
                      <span className={`badge badge-difficulty-${item.difficulty}`}>{item.difficulty}</span>
                      <span className="badge badge-neutral">Status: {item.issueStatus}</span>
                    </div>
                    <div className="card-repo">{item.repoFullName}</div>
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>{item.title}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--ink-soft)' }}>
                      Last checked: {formatDisplayDate(item.lastCheckedAt)} · {item.estimatedTime}
                    </div>

                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setEditingId(item.id);
                          setForm(issueToForm(item));
                          setFeedback(null);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        <Edit3 size={13} />
                        Edit
                      </button>

                      {confirmDeleteId === item.id ? (
                        <>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => void handleDelete(item.id)}
                          >
                            Confirm delete
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => setConfirmDeleteId(item.id)}
                        >
                          <Trash2 size={13} />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
