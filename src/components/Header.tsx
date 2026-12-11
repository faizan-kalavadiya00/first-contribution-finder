import { Bookmark, Compass, ShieldCheck } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';

interface HeaderProps {
  favoritesCount: number;
}

export function Header({ favoritesCount }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand-link">
          <span className="brand-mark" aria-hidden="true">
            <Compass size={20} />
          </span>
          <span className="brand-name">First Contribution Finder</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            Explore Issues
          </NavLink>
          <a href="/#saved" className="nav-link" title="Saved issues on this device">
            <Bookmark size={15} />
            <span>Saved</span>
            {favoritesCount > 0 && <span className="count-pill">{favoritesCount}</span>}
          </a>
          <NavLink
            to="/admin"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <ShieldCheck size={15} />
            <span>Admin</span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
