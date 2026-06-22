import { ShieldAlert, GitPullRequest, Beaker, CheckCircle, Activity, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="page" style={{ position: 'relative', zIndex: 1 }}>
      <div className="page-header">
        <h1>Analytics Hub</h1>
        <p className="page-subtitle">Real-time metrics from your Multi-Agent Swarm execution.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, var(--bg-mantle), rgba(137, 180, 250, 0.05))' }}>
          <div className="stat-card-icon"><Beaker size={24} color="var(--blue)" /></div>
          <div className="stat-card-value">1,204</div>
          <div className="stat-card-label">Tests Generated</div>
        </div>
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, var(--bg-mantle), rgba(166, 227, 161, 0.05))' }}>
          <div className="stat-card-icon"><CheckCircle size={24} color="var(--green)" /></div>
          <div className="stat-card-value">98.2%</div>
          <div className="stat-card-label">Pass Rate</div>
        </div>
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, var(--bg-mantle), rgba(203, 166, 247, 0.05))' }}>
          <div className="stat-card-icon"><Activity size={24} color="var(--purple)" /></div>
          <div className="stat-card-value">342</div>
          <div className="stat-card-label">Auto-Healed Failures</div>
        </div>
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, var(--bg-mantle), rgba(243, 139, 168, 0.05))' }}>
          <div className="stat-card-icon"><ShieldAlert size={24} color="var(--red)" /></div>
          <div className="stat-card-value" style={{ color: 'var(--red)' }}>High</div>
          <div className="stat-card-label">Current Risk Level</div>
        </div>
      </div>

      <h2 className="section-title" style={{ marginTop: '40px' }}>Recent PR Executions</h2>
      <div className="routes-table">
        <div className="table-header" style={{ gridTemplateColumns: '1fr 2fr 1fr 1fr 0.5fr' }}>
          <div>Status</div>
          <div>Repository</div>
          <div>Generated</div>
          <div>Risk</div>
          <div></div>
        </div>
        
        <div className="table-row" style={{ gridTemplateColumns: '1fr 2fr 1fr 1fr 0.5fr' }} onClick={() => navigate('/app/repos/1')}>
          <div style={{ color: 'var(--green)' }}><CheckCircle size={16} /> Passed</div>
          <div className="col-route" style={{ fontWeight: 600 }}><code>acme-corp/frontend</code></div>
          <div>12 Tests</div>
          <div><span className="badge badge-get" style={{ background: 'rgba(166, 227, 161, 0.1)', color: 'var(--green)' }}>Low</span></div>
          <div style={{ textAlign: 'right', color: 'var(--text-muted)' }}><ChevronRight size={18} /></div>
        </div>

        <div className="table-row" style={{ gridTemplateColumns: '1fr 2fr 1fr 1fr 0.5fr' }} onClick={() => navigate('/app/repos/1')}>
          <div style={{ color: 'var(--purple)' }}><Activity size={16} /> Healed</div>
          <div className="col-route" style={{ fontWeight: 600 }}><code>acme-corp/payment-gateway</code></div>
          <div>4 Tests</div>
          <div><span className="badge badge-required">High</span></div>
          <div style={{ textAlign: 'right', color: 'var(--text-muted)' }}><ChevronRight size={18} /></div>
        </div>

        <div className="table-row" style={{ gridTemplateColumns: '1fr 2fr 1fr 1fr 0.5fr' }} onClick={() => navigate('/app/repos/1')}>
          <div style={{ color: 'var(--green)' }}><CheckCircle size={16} /> Passed</div>
          <div className="col-route" style={{ fontWeight: 600 }}><code>acme-corp/backend</code></div>
          <div>0 Tests (No UI)</div>
          <div><span className="badge badge-dynamic">Medium</span></div>
          <div style={{ textAlign: 'right', color: 'var(--text-muted)' }}><ChevronRight size={18} /></div>
        </div>
      </div>
    </div>
  );
}
