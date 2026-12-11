import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="detail-page">
      <div className="container" style={{ maxWidth: 620 }}>
        <div className="status-box">
          <h2>Page not found</h2>
          <p>
            The issue guide or page you are looking for does not exist or may have moved.
          </p>
          <Link to="/" className="btn btn-primary">
            Return to Issue Finder
          </Link>
        </div>
      </div>
    </div>
  );
}
