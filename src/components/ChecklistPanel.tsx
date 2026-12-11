import { CheckCircle2, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PR_CHECKLIST_STEPS } from '../lib/checklist';
import { getChecklistProgress, resetChecklistProgress, setChecklistStepDone } from '../lib/storage';

interface ChecklistPanelProps {
  issueKey: string;
}

export function ChecklistPanel({ issueKey }: ChecklistPanelProps) {
  const [progress, setProgress] = useState<Record<string, boolean>>(() => getChecklistProgress(issueKey));

  useEffect(() => {
    setProgress(getChecklistProgress(issueKey));
  }, [issueKey]);

  const completedCount = PR_CHECKLIST_STEPS.filter((step) => Boolean(progress[step.id])).length;
  const percent = Math.round((completedCount / PR_CHECKLIST_STEPS.length) * 100);

  function handleToggle(stepId: string) {
    const next = setChecklistStepDone(issueKey, stepId, !progress[stepId]);
    setProgress(next);
  }

  function handleReset() {
    setProgress(resetChecklistProgress(issueKey));
  }

  return (
    <aside className="panel checklist-sidebar" aria-labelledby="checklist-heading">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <h2 id="checklist-heading" style={{ margin: 0 }}>
          <CheckCircle2 size={18} color="var(--brand)" />
          Pull request checklist
        </h2>
        <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--brand)' }}>
          {completedCount}/{PR_CHECKLIST_STEPS.length}
        </span>
      </div>

      <p style={{ margin: '6px 0 0', fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
        Progress is saved automatically in your browser on this device.
      </p>

      <div className="progress-track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>

      <div className="checklist-items">
        {PR_CHECKLIST_STEPS.map((step) => {
          const isDone = Boolean(progress[step.id]);
          return (
            <label key={step.id} className={`checklist-item${isDone ? ' done' : ''}`}>
              <input
                type="checkbox"
                checked={isDone}
                onChange={() => handleToggle(step.id)}
              />
              <div>
                <div className="checklist-item-title">{step.title}</div>
                <div className="checklist-item-tip">{step.tip}</div>
              </div>
            </label>
          );
        })}
      </div>

      {completedCount > 0 && (
        <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleReset}>
            <RotateCcw size={14} />
            Reset checklist
          </button>
        </div>
      )}
    </aside>
  );
}
