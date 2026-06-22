import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, ArrowLeft, Route, FileText, Zap, Shield, Link2, FormInput } from 'lucide-react';
import { getRepo, listRepoTests, listRepoRuns, generateBatch, type RepoDetail, type RouteData, type GeneratedTest, type TestRun } from '../services/api';
import toast from 'react-hot-toast';

export default function RepoOverview() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [repo, setRepo] = useState<RepoDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tests, setTests] = useState<GeneratedTest[]>([]);
  const [runs, setRuns] = useState<TestRun[]>([]);
  const [activeTab, setActiveTab] = useState<'routes' | 'tests' | 'runs'>('routes');
  const [isBatchGenerating, setIsBatchGenerating] = useState(false);

  useEffect(() => {
    if (!id) return;
    loadRepo(id);
  }, [id]);

  const loadRepo = async (repoId: string) => {
    try {
      const [repoRes, testsRes, runsRes] = await Promise.all([
        getRepo(repoId),
        listRepoTests(repoId),
        listRepoRuns(repoId)
      ]);
      setRepo(repoRes.data);
      setTests(testsRes.data);
      setRuns(runsRes.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load repository');
    } finally {
      setLoading(false);
    }
  };

  const handleBatchGenerate = async () => {
    if (!id || !confirm('Generate tests for all routes in this repository? This may take a while.')) return;
    setIsBatchGenerating(true);
    try {
      const { data } = await generateBatch(id, 10); // Limit to 10 for demo/safety
      toast.success(`Batch generation started for ${data.totalRoutes} routes. Job ID: ${data.jobId}`);
      // Reload tests after a short delay
      setTimeout(() => loadRepo(id), 2000);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Batch generation failed');
    } finally {
      setIsBatchGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="loading-state">
          <Loader2 size={32} className="spin" />
          <span>Loading analysis...</span>
        </div>
      </div>
    );
  }

  if (error || !repo) {
    return (
      <div className="page">
        <div className="empty-state">
          <p>{error || 'Repository not found'}</p>
          <button className="btn btn-secondary" onClick={() => navigate('/')}>Go Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <button className="btn-back" onClick={() => navigate('/')}>
        <ArrowLeft size={18} /> Back
      </button>

      <div className="page-header">
        <h1>{repo.owner}/{repo.name}</h1>
        <div className="header-badges">
          <span className="badge badge-framework">{repo.framework}</span>
          {repo.version && <span className="badge badge-version">v{repo.version}</span>}
          {repo.router && <span className="badge badge-router">{repo.router} router</span>}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-icon" style={{ color: '#89b4fa' }}>
            <Route size={24} />
          </div>
          <div className="stat-card-value">{repo.summary.totalRoutes}</div>
          <div className="stat-card-label">Routes</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ color: '#a6e3a1' }}>
            <FormInput size={24} />
          </div>
          <div className="stat-card-value">{repo.summary.totalForms}</div>
          <div className="stat-card-label">Forms</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ color: '#f9e2af' }}>
            <Zap size={24} />
          </div>
          <div className="stat-card-value">{repo.summary.totalApiCalls}</div>
          <div className="stat-card-label">API Calls</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ color: '#f38ba8' }}>
            <Shield size={24} />
          </div>
          <div className="stat-card-value">{repo.summary.authProtectedRoutes}</div>
          <div className="stat-card-label">Auth Protected</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ color: '#cba6f7' }}>
            <Zap size={24} />
          </div>
          <div className="stat-card-value">{repo.summary.totalInteractiveElements}</div>
          <div className="stat-card-label">Interactive Elements</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ color: '#94e2d5' }}>
            <Link2 size={24} />
          </div>
          <div className="stat-card-value">{repo.summary.totalLinks}</div>
          <div className="stat-card-label">Links</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab ${activeTab === 'routes' ? 'active' : ''}`} onClick={() => setActiveTab('routes')}>Routes ({repo.routes.length})</button>
        <button className={`tab ${activeTab === 'tests' ? 'active' : ''}`} onClick={() => setActiveTab('tests')}>Tests ({tests.length})</button>
        <button className={`tab ${activeTab === 'runs' ? 'active' : ''}`} onClick={() => setActiveTab('runs')}>Runs ({runs.length})</button>
      </div>

      {activeTab === 'routes' && (
        <div className="section" style={{ marginTop: 0 }}>
          <div className="routes-table">
            <div className="table-header">
              <span className="col-route">Route</span>
              <span className="col-auth">Auth</span>
              <span className="col-forms">Forms</span>
              <span className="col-apis">APIs</span>
              <span className="col-elements">Elements</span>
            </div>
            {repo.routes.map(route => (
              <div
                key={route.id}
                className="table-row"
                onClick={() => navigate(`/repos/${repo.id}/routes/${route.id}`)}
              >
                <span className="col-route">
                  <FileText size={16} />
                  <code>{route.route}</code>
                  {route.isDynamic && <span className="badge badge-dynamic">dynamic</span>}
                </span>
                <span className="col-auth">
                  {route.authRequired ? (
                    <span className="badge badge-auth">
                      <Shield size={12} /> Protected
                    </span>
                  ) : (
                    <span className="text-muted">Public</span>
                  )}
                </span>
                <span className="col-forms">{route.pageContext?.forms?.length || 0}</span>
                <span className="col-apis">{route.pageContext?.apiCalls?.length || 0}</span>
                <span className="col-elements">{route.pageContext?.interactiveElements?.length || 0}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'tests' && (
        <div className="section" style={{ marginTop: 0 }}>
          <div className="action-bar" style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p className="text-muted">AI-generated Playwright tests for this repository.</p>
            <button 
              className="btn btn-primary" 
              onClick={handleBatchGenerate}
              disabled={isBatchGenerating || repo.routes.length === 0}
            >
              {isBatchGenerating ? <Loader2 size={16} className="spin" /> : <Zap size={16} />}
              Batch Generate Tests
            </button>
          </div>

          {tests.length === 0 ? (
            <div className="empty-state card">
              <FileText size={32} style={{ opacity: 0.5 }} />
              <p>No tests have been generated yet.</p>
              <button className="btn btn-secondary" onClick={() => setActiveTab('routes')}>Go to Routes to generate one</button>
            </div>
          ) : (
            <div className="routes-table">
              <div className="table-header" style={{ gridTemplateColumns: '1.5fr 2fr 1fr 1fr' }}>
                <span className="col-route">Test Name</span>
                <span className="col-route">Target Route</span>
                <span className="col-auth">Status</span>
                <span className="col-elements">Created</span>
              </div>
              {tests.map(test => (
                <div
                  key={test.id}
                  className="table-row"
                  style={{ gridTemplateColumns: '1.5fr 2fr 1fr 1fr' }}
                  onClick={() => navigate(`/repos/${repo.id}/tests/${test.id}`)}
                >
                  <span className="col-route">
                    <FileText size={16} />
                    <span>{test.testName}</span>
                  </span>
                  <span className="col-route">
                    <code>{test.route}</code>
                  </span>
                  <span className="col-auth">
                    <span className={`badge badge-${test.status === 'compiled' ? 'get' : test.status === 'failed' ? 'delete' : 'dynamic'}`}>
                      {test.status}
                    </span>
                  </span>
                  <span className="col-elements text-muted text-sm">
                    {new Date(test.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'runs' && (
        <div className="section" style={{ marginTop: 0 }}>
          {runs.length === 0 ? (
            <div className="empty-state card">
              <Zap size={32} style={{ opacity: 0.5 }} />
              <p>No tests have been executed yet.</p>
              <button className="btn btn-secondary" onClick={() => setActiveTab('tests')}>Go to Tests to run one</button>
            </div>
          ) : (
            <div className="routes-table">
              <div className="table-header" style={{ gridTemplateColumns: '1.5fr 2fr 1fr 1fr' }}>
                <span className="col-route">Run Target</span>
                <span className="col-route">Base URL</span>
                <span className="col-auth">Status</span>
                <span className="col-elements">Executed</span>
              </div>
              {runs.map(run => (
                <div
                  key={run.id}
                  className="table-row"
                  style={{ gridTemplateColumns: '1.5fr 2fr 1fr 1fr' }}
                  onClick={() => navigate(`/repos/${repo.id}/runs/${run.id}`)}
                >
                  <span className="col-route">
                    <Zap size={16} />
                    <span>{run.test?.testName || 'Unknown Test'}</span>
                  </span>
                  <span className="col-route">
                    <code>{run.baseUrl}</code>
                  </span>
                  <span className="col-auth">
                    <span className={`badge badge-${run.status === 'passed' ? 'get' : run.status === 'failed' ? 'delete' : 'dynamic'}`}>
                      {run.status}
                    </span>
                  </span>
                  <span className="col-elements text-muted text-sm">
                    {new Date(run.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
