import { AlertTriangle, RotateCcw, SearchX } from 'lucide-react';

export function LoadingGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="cards-grid" aria-busy="true" aria-label="Loading issues">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="skeleton-card" />
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
}: {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="status-box" role="status">
      <SearchX size={34} color="#737f78" />
      <h3>{title}</h3>
      <p>{message}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn-secondary" onClick={onAction}>
          <RotateCcw size={15} />
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ErrorState({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="status-box" role="alert">
      <AlertTriangle size={34} color="#b43c32" />
      <h3>{title}</h3>
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          <RotateCcw size={15} />
          Try again
        </button>
      )}
    </div>
  );
}
