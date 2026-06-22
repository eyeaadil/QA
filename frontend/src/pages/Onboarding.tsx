import { Terminal, Github, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Onboarding() {
  const navigate = useNavigate();

  return (
    <div className="page" style={{ position: 'relative', zIndex: 1 }}>
      <div className="page-header" style={{ textAlign: 'center', marginBottom: '48px' }}>
        <h1 style={{ fontSize: '2.5rem' }}>Welcome to QA-Tester</h1>
        <p className="page-subtitle" style={{ fontSize: '1.1rem' }}>Get your Multi-Agent Swarm running in under 60 seconds.</p>
      </div>

      <div className="steps-grid" style={{ maxWidth: '900px', margin: '0 auto' }}>
        <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
          <div className="badge badge-framework" style={{ position: 'absolute', top: '16px', right: '16px' }}>Step 1</div>
          <div style={{ marginBottom: '16px' }}><Terminal size={32} color="var(--blue)" /></div>
          <h3>Install the CLI</h3>
          <p className="text-muted" style={{ marginBottom: '16px' }}>Install the execution engine globally on your machine.</p>
          <div style={{ background: 'var(--bg-crust)', padding: '12px', borderRadius: 'var(--radius-sm)', fontFamily: 'monospace', color: 'var(--green)' }}>
            npm install -g @qa-tester/cli
          </div>
        </div>

        <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
          <div className="badge badge-framework" style={{ position: 'absolute', top: '16px', right: '16px' }}>Step 2</div>
          <div style={{ marginBottom: '16px' }}><CheckCircle2 size={32} color="var(--purple)" /></div>
          <h3>Authenticate</h3>
          <p className="text-muted" style={{ marginBottom: '16px' }}>Link your local environment to your secure SaaS backend.</p>
          <div style={{ background: 'var(--bg-crust)', padding: '12px', borderRadius: 'var(--radius-sm)', fontFamily: 'monospace', color: 'var(--text-primary)' }}>
            export QA_TESTER_API_KEY="..."
          </div>
          <button 
            className="btn btn-secondary" 
            style={{ width: '100%', marginTop: '12px', fontSize: '0.8rem' }}
            onClick={() => navigate('/app/settings')}
          >
            Get Your API Key <ArrowRight size={14} />
          </button>
        </div>

        <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
          <div className="badge badge-framework" style={{ position: 'absolute', top: '16px', right: '16px' }}>Step 3</div>
          <div style={{ marginBottom: '16px' }}><Github size={32} color="var(--yellow)" /></div>
          <h3>Initialize CI/CD</h3>
          <p className="text-muted" style={{ marginBottom: '16px' }}>Run the init command inside your repository to generate tests.</p>
          <div style={{ background: 'var(--bg-crust)', padding: '12px', borderRadius: 'var(--radius-sm)', fontFamily: 'monospace', color: 'var(--text-primary)' }}>
            qa-tester init
          </div>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: '60px' }}>
        <button className="btn btn-primary" onClick={() => navigate('/app/dashboard')} style={{ padding: '16px 32px', fontSize: '1.1rem' }}>
          Go to Analytics Dashboard
        </button>
      </div>
    </div>
  );
}
