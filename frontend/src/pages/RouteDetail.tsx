import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, ArrowLeft, Shield, FileCode, Zap } from 'lucide-react';
import { getRoute, generateTest, type RouteData } from '../services/api';
import toast from 'react-hot-toast';

export default function RouteDetail() {
  const { repoId, routeId } = useParams<{ repoId: string; routeId: string }>();
  const navigate = useNavigate();
  const [route, setRoute] = useState<RouteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'json'>('overview');

  useEffect(() => {
    if (!repoId || !routeId) return;
    loadRoute(repoId, routeId);
  }, [repoId, routeId]);

  const loadRoute = async (rId: string, rtId: string) => {
    try {
      const { data } = await getRoute(rId, rtId);
      setRoute(data);
    } catch {
      // Error handled in UI
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateTest = async () => {
    if (!routeId) return;
    setIsGenerating(true);
    try {
      const { data } = await generateTest(routeId);
      if (data.status === 'success') {
        toast.success('Test generated successfully!');
        navigate(`/repos/${repoId}/tests/${data.testId}`);
      } else {
        toast.error('Test generation failed to compile. See details.');
        navigate(`/repos/${repoId}/tests/${data.testId}`);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Test generation failed');
    } finally {
      setIsGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="loading-state"><Loader2 size={32} className="spin" /> Loading...</div>
      </div>
    );
  }

  if (!route) {
    return (
      <div className="page">
        <div className="empty-state"><p>Route not found</p></div>
      </div>
    );
  }

  const ctx = route.pageContext || {};

  return (
    <div className="page">
      <button className="btn-back" onClick={() => navigate(`/repos/${repoId}`)}>
        <ArrowLeft size={18} /> Back to Routes
      </button>

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1><code>{route.route}</code></h1>
          <div className="header-badges">
            {route.authRequired && (
              <span className="badge badge-auth"><Shield size={12} /> Auth Required</span>
            )}
            {route.isDynamic && <span className="badge badge-dynamic">Dynamic Route</span>}
            <span className="badge badge-file"><FileCode size={12} /> {route.filePath}</span>
          </div>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={handleGenerateTest}
          disabled={isGenerating}
        >
          {isGenerating ? (
            <><Loader2 size={16} className="spin" /> Generating...</>
          ) : (
            <><Zap size={16} /> Generate Test</>
          )}
        </button>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>Overview</button>
        <button className={`tab ${activeTab === 'json' ? 'active' : ''}`} onClick={() => setActiveTab('json')}>JSON Context</button>
      </div>

      {activeTab === 'overview' ? (
        <div className="route-detail-grid">
          {/* Forms */}
          {ctx.forms && ctx.forms.length > 0 && (
            <div className="card detail-card">
              <h3>Forms ({ctx.forms.length})</h3>
              {ctx.forms.map((form: any, i: number) => (
                <div key={i} className="detail-item">
                  <div className="detail-item-header">
                    {form.formId && <code>{form.formId}</code>}
                    {form.method && <span className="badge badge-method">{form.method}</span>}
                    {form.action && <span className="text-muted">{form.action}</span>}
                  </div>
                  <div className="field-list">
                    {form.fields.map((field: any, j: number) => (
                      <div key={j} className="field-item">
                        <code>{field.name}</code>
                        <span className="badge badge-type">{field.type}</span>
                        {field.required && <span className="badge badge-required">required</span>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Interactive Elements */}
          {ctx.interactiveElements && ctx.interactiveElements.length > 0 && (
            <div className="card detail-card">
              <h3>Interactive Elements ({ctx.interactiveElements.length})</h3>
              <div className="element-list">
                {ctx.interactiveElements.map((el: any, i: number) => (
                  <div key={i} className="element-item">
                    <span className="badge badge-el-type">{el.type}</span>
                    {el.label && <span className="el-label">{el.label}</span>}
                    {el.name && <code>{el.name}</code>}
                    {el.target && <span className="text-muted">→ {el.target}</span>}
                    {el.selector && el.selector.strategy !== 'none' && (
                      <span className="badge badge-selector">{el.selector.strategy}: {el.selector.value}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* API Calls */}
          {ctx.apiCalls && ctx.apiCalls.length > 0 && (
            <div className="card detail-card">
              <h3>API Calls ({ctx.apiCalls.length})</h3>
              <div className="api-list">
                {ctx.apiCalls.map((api: any, i: number) => (
                  <div key={i} className="api-item">
                    <span className={`badge badge-method badge-${api.method.toLowerCase()}`}>{api.method}</span>
                    <code>{api.endpoint}</code>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Links */}
          {ctx.links && ctx.links.length > 0 && (
            <div className="card detail-card">
              <h3>Links ({ctx.links.length})</h3>
              <div className="link-list">
                {ctx.links.map((link: any, i: number) => (
                  <div key={i} className="link-item">
                    <span>{link.label || '(no label)'}</span>
                    <code>→ {link.target}</code>
                    {link.isExternal && <span className="badge badge-external">external</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="card json-card">
          <pre className="json-viewer">
            {JSON.stringify(ctx, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
