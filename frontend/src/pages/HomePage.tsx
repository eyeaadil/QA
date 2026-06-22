import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, GitBranch, Trash2, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { analyzeRepo, listRepos, deleteRepo, type RepoSummary } from '../services/api';

export default function HomePage() {
  const [repos, setRepos] = useState<RepoSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadRepos();
  }, []);

  const loadRepos = async () => {
    try {
      const { data } = await listRepos();
      setRepos(data);
    } catch (err) {
      console.error('Failed to load repos:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete analysis for ${name}?`)) return;
    try {
      await deleteRepo(id);
      toast.success('Deleted.');
      setRepos(repos.filter(r => r.id !== id));
    } catch {
      toast.error('Delete failed.');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Test Analytics Hub</h1>
        <p className="page-subtitle">View your automated Playwright test runs across all your projects.</p>
      </div>

      {/* CLI Instructions Card */}
      <div className="card analyze-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', backgroundColor: '#1a1f36', borderColor: '#2d3748' }}>
        <h3 style={{ color: '#fff', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <GitBranch size={20} className="text-primary" />
          Install the CLI to start testing
        </h3>
        <p style={{ color: '#a0aec0', fontSize: '0.95rem', lineHeight: '1.5' }}>
          To automatically generate and run UI tests, install our CLI tool in your project. It securely analyzes your UI locally without uploading your source code.
        </p>
        <div style={{ background: '#0d1117', padding: '1rem', borderRadius: '8px', fontFamily: 'monospace', color: '#e2e8f0', border: '1px solid #2d3748', marginTop: '0.5rem' }}>
          $ npm install -D @qa-tester/cli<br />
          $ npx qa-tester agent --url http://localhost:3000
        </div>
      </div>

      {/* Previous Analyses */}
      <div className="section">
        <h2 className="section-title">Previous Analyses</h2>
        {loading ? (
          <div className="loading-state">
            <Loader2 size={24} className="spin" />
            <span>Loading...</span>
          </div>
        ) : repos.length === 0 ? (
          <div className="empty-state">
            <GitBranch size={48} />
            <p>No repositories analyzed yet.</p>
            <p className="text-muted">Enter a GitHub repository above to get started.</p>
          </div>
        ) : (
          <div className="repo-grid">
            {repos.map(repo => (
              <div
                key={repo.id}
                className="card repo-card"
                onClick={() => navigate(`/repos/${repo.id}`)}
              >
                <div className="repo-card-header">
                  <div>
                    <h3 className="repo-name">{repo.owner}/{repo.name}</h3>
                    <span className="badge badge-framework">{repo.framework}</span>
                    {repo.version && <span className="badge badge-version">v{repo.version}</span>}
                  </div>
                  <button
                    className="btn-icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(repo.id, `${repo.owner}/${repo.name}`);
                    }}
                    title="Delete analysis"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="repo-card-stats">
                  <div className="stat">
                    <span className="stat-value">{repo.routeCount}</span>
                    <span className="stat-label">Routes</span>
                  </div>
                </div>
                {repo.analyzedAt && (
                  <p className="text-muted text-sm">
                    Analyzed {new Date(repo.analyzedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
