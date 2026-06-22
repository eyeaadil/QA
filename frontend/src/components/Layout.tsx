import { Link, useLocation } from 'react-router-dom';
import { Scan, Github, Terminal, Layers } from 'lucide-react';

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  return (
    <div className="app-layout" style={{ position: 'relative' }}>
      <div className="landing-grid-bg" />
      <nav className="sidebar" style={{ zIndex: 1, position: 'relative' }}>
        <div className="sidebar-header">
          <div className="logo">
            <Scan size={28} />
            <span>QA Tester</span>
          </div>
          <p className="logo-subtitle">AI Repo Intelligence</p>
        </div>

        <div className="nav-links">
          <Link to="/app/dashboard" className={`nav-link ${location.pathname === '/app/dashboard' ? 'active' : ''}`}>
            <Scan size={18} />
            <span>Dashboard</span>
          </Link>
          <Link to="/app/onboarding" className={`nav-link ${location.pathname === '/app/onboarding' ? 'active' : ''}`}>
            <Terminal size={18} />
            <span>Onboarding</span>
          </Link>
          <Link to="/app/settings" className={`nav-link ${location.pathname === '/app/settings' ? 'active' : ''}`}>
            <Layers size={18} />
            <span>Settings</span>
          </Link>
        </div>

        <div className="sidebar-footer">
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="nav-link">
            <Github size={18} />
            <span>GitHub</span>
          </a>
        </div>
      </nav>

      <main className={`main-content ${location.pathname === '/app/sandbox' || location.pathname === '/app/suites' ? 'no-padding' : ''}`} style={{ background: 'transparent', zIndex: 1, position: 'relative' }}>
        {children}
      </main>
    </div>
  );
}
