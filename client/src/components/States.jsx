// Shared loading / error / empty states so every page behaves the same way.

export function Loading({ message = "Loading…" }) {
  return (
    <div className="state-box">
      <div className="spinner" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-box error">
      <p>⚠️ {message}</p>
      {onRetry && (
        <button className="btn btn-outline" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, message, action }) {
  return (
    <div className="state-box">
      <p className="state-title">{title}</p>
      <p>{message}</p>
      {action}
    </div>
  );
}
