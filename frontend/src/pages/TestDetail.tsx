import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, ArrowLeft, CheckCircle, XCircle, Clock, FileCode, Play } from 'lucide-react';
import { getTest, startTestRun, type GeneratedTest } from '../services/api';
import toast from 'react-hot-toast';

export default function TestDetail() {
  const { repoId, testId } = useParams<{ repoId: string; testId: string }>();
  const navigate = useNavigate();
  const [test, setTest] = useState<GeneratedTest | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRunModal, setShowRunModal] = useState(false);
  const [baseUrl, setBaseUrl] = useState('');
  const [isStartingRun, setIsStartingRun] = useState(false);

  useEffect(() => {
    if (!testId) return;
    loadTest(testId);
    
    // Poll if still generating
    const interval = setInterval(() => {
      if (test && (test.status === 'pending' || test.status === 'generating')) {
        loadTest(testId);
      }
    }, 3000);
    
    return () => clearInterval(interval);
  }, [testId, test?.status]);

  const loadTest = async (id: string) => {
    try {
      const { data } = await getTest(id);
      setTest(data);
      // Auto-guess baseUrl from repo/route could go here
    } catch {
      // Error handled in UI
    } finally {
      setLoading(false);
    }
  };

  const handleStartRun = async () => {
    if (!baseUrl) {
      toast.error('Please enter a staging URL');
      return;
    }
    
    setIsStartingRun(true);
    try {
      const { data } = await startTestRun(testId!, baseUrl);
      toast.success('Test run queued successfully!');
      setShowRunModal(false);
      navigate(`/repos/${repoId}/runs/${data.id}`);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to start test run');
    } finally {
      setIsStartingRun(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="loading-state"><Loader2 size={32} className="spin" /> Loading test...</div>
      </div>
    );
  }

  if (!test) {
    return (
      <div className="page">
        <div className="empty-state"><p>Test not found</p></div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="action-bar" style={{ marginBottom: 24 }}>
        <button className="btn-back" onClick={() => navigate(`/repos/${repoId}`)}>
          <ArrowLeft size={18} /> Back to Repository
        </button>
      </div>

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>{test.testName}</h1>
          <div className="header-badges">
            <span className={`badge badge-${test.status === 'compiled' ? 'get' : test.status === 'failed' ? 'delete' : 'dynamic'}`}>
              {test.status === 'compiled' && <CheckCircle size={12} />}
              {test.status === 'failed' && <XCircle size={12} />}
              {(test.status === 'pending' || test.status === 'generating') && <Clock size={12} />}
              {test.status.toUpperCase()}
            </span>
            <span className="badge badge-route">Route: {test.route}</span>
            {test.retryCount > 0 && <span className="badge badge-warning">{test.retryCount} Retries</span>}
          </div>
        </div>
        
        <button 
          className="btn btn-primary" 
          disabled={test.status !== 'compiled'}
          onClick={() => setShowRunModal(true)}
        >
          <Play size={16} /> Run Test (Phase 3)
        </button>
      </div>

      {showRunModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(17, 17, 27, 0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="card" style={{ width: 400, maxWidth: '90%' }}>
            <h2 style={{ marginBottom: 16 }}>Run Test</h2>
            <p className="text-muted" style={{ marginBottom: 16 }}>Enter the base URL of your staging or local environment where this route is hosted.</p>
            
            <div style={{ marginBottom: 20 }}>
              <input 
                type="url" 
                className="text-input" 
                placeholder="https://staging.myapp.com"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                style={{ paddingLeft: 14 }}
              />
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <button className="btn btn-secondary" onClick={() => setShowRunModal(false)}>Cancel</button>
              <button 
                className="btn btn-primary" 
                onClick={handleStartRun}
                disabled={isStartingRun || !baseUrl}
              >
                {isStartingRun ? <Loader2 size={16} className="spin" /> : <Play size={16} />} 
                Execute Sandbox
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="section">
        <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 className="section-title" style={{ margin: 0 }}><FileCode size={20} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: 8 }}/> Source Code</h2>
        </div>
        
        {test.status === 'failed' && test.metadata?.errors && (
          <div className="card" style={{ borderLeft: '4px solid #f38ba8', marginBottom: 24 }}>
            <h3 style={{ color: '#f38ba8', marginTop: 0 }}>Compilation Errors</h3>
            <pre style={{ color: '#f38ba8', background: 'rgba(243, 139, 168, 0.1)', padding: 12, borderRadius: 4, whiteSpace: 'pre-wrap' }}>
              {test.metadata.errors.join('\n\n')}
            </pre>
          </div>
        )}

        {(test.status === 'pending' || test.status === 'generating') ? (
          <div className="empty-state card" style={{ height: 400 }}>
            <Loader2 size={48} className="spin" style={{ color: '#89b4fa', marginBottom: 16 }} />
            <p>AI is generating and validating the Playwright test...</p>
            <p className="text-muted text-sm">This usually takes 10-20 seconds.</p>
          </div>
        ) : (
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <pre className="json-viewer" style={{ margin: 0, padding: 24, fontSize: 14, fontFamily: 'monospace', lineHeight: 1.5, background: '#1e1e2e', overflowX: 'auto' }}>
              {test.sourceCode || '// Source code unavailable'}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
