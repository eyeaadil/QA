import { useState } from 'react';
import { Key, Copy, Check, Shield, Zap } from 'lucide-react';

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState('qat_sk_live_9a8b7c6d5e4f3g2h1i0j');
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const generateNewKey = () => {
    // Mock backend call
    const newKey = 'qat_sk_live_' + Math.random().toString(36).substring(2, 15);
    setApiKey(newKey);
  };

  return (
    <div className="page" style={{ position: 'relative', zIndex: 1 }}>
      <div className="page-header">
        <h1>API Keys & Billing</h1>
        <p className="page-subtitle">Manage your SaaS integration keys and subscription.</p>
      </div>

      <div className="route-detail-grid">
        <div className="card">
          <div className="detail-item-header" style={{ marginBottom: '16px' }}>
            <Key size={20} color="var(--blue)" />
            <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--text-primary)' }}>Your Secret API Key</h3>
          </div>
          <p className="text-muted" style={{ marginBottom: '24px' }}>
            Use this key to authenticate the QA-Tester CLI on your local machine or inside your GitHub Actions. Do not share it publicly.
          </p>

          <div className="input-group" style={{ marginBottom: '24px' }}>
            <Shield className="input-icon" size={18} />
            <input 
              type="text" 
              className="text-input" 
              value={apiKey}
              readOnly
              style={{ paddingRight: '50px' }}
            />
            <button 
              className="btn-icon" 
              onClick={handleCopy}
              style={{ position: 'absolute', right: '12px', background: 'var(--bg-surface1)' }}
            >
              {copied ? <Check size={16} color="var(--green)" /> : <Copy size={16} />}
            </button>
          </div>

          <button className="btn btn-secondary" onClick={generateNewKey}>
            Roll API Key
          </button>
        </div>

        <div className="card" style={{ background: 'linear-gradient(135deg, var(--bg-mantle), rgba(203, 166, 247, 0.05))' }}>
          <div className="detail-item-header" style={{ marginBottom: '16px' }}>
            <Zap size={20} color="var(--purple)" />
            <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--text-primary)' }}>Current Plan</h3>
          </div>
          
          <div className="stats-grid" style={{ marginBottom: '0' }}>
            <div className="stat-card" style={{ background: 'transparent', border: 'none', padding: '0', textAlign: 'left' }}>
              <div className="stat-card-value" style={{ color: 'var(--purple)', fontSize: '2.5rem' }}>Pro</div>
              <div className="stat-card-label">Tier</div>
            </div>
            <div className="stat-card" style={{ background: 'transparent', border: 'none', padding: '0', textAlign: 'left' }}>
              <div className="stat-card-value" style={{ fontSize: '2.5rem' }}>142</div>
              <div className="stat-card-label">Agents Run (This Month)</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
