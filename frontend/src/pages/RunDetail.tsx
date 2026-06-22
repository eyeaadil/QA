import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, ArrowLeft, CheckCircle, XCircle, Clock, Terminal, Image as ImageIcon, Video, FileArchive } from 'lucide-react';
import { getTestRun, type TestRun } from '../services/api';

export default function RunDetail() {
  const { repoId, runId } = useParams<{ repoId: string; runId: string }>();
  const navigate = useNavigate();
  const [run, setRun] = useState<TestRun | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'logs' | 'artifacts'>('logs');

  useEffect(() => {
    if (!runId) return;
    loadRun(runId);
    
    // Poll if still queued or running
    const interval = setInterval(() => {
      if (run && (run.status === 'queued' || run.status === 'running')) {
        loadRun(runId);
      }
    }, 3000);
    
    return () => clearInterval(interval);
  }, [runId, run?.status]);

  const loadRun = async (id: string) => {
    try {
      const { data } = await getTestRun(id);
      setRun(data);
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="loading-state"><Loader2 size={32} className="spin" /> Loading run details...</div>
      </div>
    );
  }

  if (!run) {
    return (
      <div className="page">
        <div className="empty-state"><p>Run not found</p></div>
      </div>
    );
  }

  const isComplete = !['queued', 'running'].includes(run.status);
  const artifacts = run.artifacts || [];

  return (
    <div className="page">
      <div className="action-bar" style={{ marginBottom: 24 }}>
        <button className="btn-back" onClick={() => navigate(`/repos/${repoId}`)}>
          <ArrowLeft size={18} /> Back to Repository
        </button>
      </div>

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Run for {run.test?.testName || run.testId}</h1>
          <div className="header-badges">
            <span className={`badge badge-${run.status === 'passed' ? 'get' : run.status === 'failed' ? 'delete' : 'dynamic'}`}>
              {run.status === 'passed' && <CheckCircle size={12} />}
              {run.status === 'failed' && <XCircle size={12} />}
              {!isComplete && <Clock size={12} />}
              {run.status.toUpperCase()}
            </span>
            <span className="badge badge-route">Base URL: {run.baseUrl}</span>
            {run.duration && <span className="badge badge-file">{run.duration}s</span>}
          </div>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab ${activeTab === 'logs' ? 'active' : ''}`} onClick={() => setActiveTab('logs')}>
          <Terminal size={16} style={{ display: 'inline', marginRight: 8, verticalAlign: 'text-bottom' }}/> Logs
        </button>
        {artifacts.length > 0 && (
          <button className={`tab ${activeTab === 'artifacts' ? 'active' : ''}`} onClick={() => setActiveTab('artifacts')}>
            Artifacts ({artifacts.length})
          </button>
        )}
      </div>

      {activeTab === 'logs' ? (
        <div className="section" style={{ marginTop: 0 }}>
          {!isComplete ? (
            <div className="empty-state card" style={{ height: 400 }}>
              <Loader2 size={48} className="spin" style={{ color: '#89b4fa', marginBottom: 16 }} />
              <p>Executing test in Docker Sandbox...</p>
              <p className="text-muted text-sm">Pulling the container and running Playwright.</p>
            </div>
          ) : (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '12px 16px', background: '#313244', borderBottom: '1px solid rgba(137, 180, 250, 0.12)', display: 'flex', gap: 16 }}>
                <span style={{ fontSize: '0.85rem', color: '#cdd6f4', fontWeight: 600 }}>Standard Output</span>
              </div>
              <pre className="json-viewer" style={{ margin: 0, padding: 16, fontSize: 13, background: '#1e1e2e', minHeight: 200 }}>
                {run.logs?.stdout || 'No standard output recorded.'}
              </pre>
              {run.logs?.stderr && (
                <>
                  <div style={{ padding: '12px 16px', background: '#313244', borderTop: '1px solid rgba(137, 180, 250, 0.12)', borderBottom: '1px solid rgba(137, 180, 250, 0.12)', display: 'flex', gap: 16 }}>
                    <span style={{ fontSize: '0.85rem', color: '#f38ba8', fontWeight: 600 }}>Standard Error</span>
                  </div>
                  <pre className="json-viewer" style={{ margin: 0, padding: 16, fontSize: 13, background: '#1e1e2e', color: '#f38ba8' }}>
                    {run.logs.stderr}
                  </pre>
                </>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="section" style={{ marginTop: 0 }}>
          <div className="route-detail-grid">
            {artifacts.map(a => (
              <div key={a.id} className="card detail-card" style={{ padding: 16 }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  {a.type === 'screenshot' && <ImageIcon size={16} />}
                  {a.type === 'video' && <Video size={16} />}
                  {a.type === 'trace' && <FileArchive size={16} />}
                  <span style={{ textTransform: 'capitalize' }}>{a.type}</span>
                </h3>
                {a.type === 'screenshot' ? (
                  <img src={`http://localhost:3001${a.url}`} alt="Failure Screenshot" style={{ width: '100%', borderRadius: 8, border: '1px solid rgba(137,180,250,0.12)' }} />
                ) : (
                  <div style={{ background: 'rgba(137, 180, 250, 0.05)', padding: 16, borderRadius: 8, textAlign: 'center' }}>
                    <a href={`http://localhost:3001${a.url}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                      Download {a.type}
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
