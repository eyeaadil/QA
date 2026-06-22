import { useNavigate } from 'react-router-dom';
import { Zap, Shield, Bot, Globe, ArrowRight, Play, Sparkles, CheckCircle2 } from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  const handleSignIn = () => {
    // Bypass auth for now — just redirect to the dashboard
    navigate('/app/dashboard');
  };

  return (
    <div className="landing-page">
      {/* Animated background grid */}
      <div className="landing-grid-bg" />

      {/* Navbar */}
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <div className="landing-logo">
            <div className="landing-logo-icon">
              <Zap size={20} />
            </div>
            <span>QA Tester</span>
          </div>
          <div className="landing-nav-links">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it Works</a>
          </div>
          <button className="btn-signin" onClick={handleSignIn}>
            <Sparkles size={16} />
            Sign In
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="hero-badge">
          <Bot size={14} />
          <span>AI-Powered Testing Platform</span>
        </div>
        <h1 className="hero-title">
          Test Any Website With
          <br />
          <span className="hero-gradient">Natural Language</span>
        </h1>
        <p className="hero-description">
          Describe your test in plain English. Our intelligent agent explores,
          clicks, fills, and verifies — so you don't have to write a single line of code.
        </p>
        <div className="hero-actions">
          <button className="btn-hero-primary" onClick={handleSignIn}>
            <Play size={18} />
            Get Started Free
          </button>
          <a href="#how-it-works" className="btn-hero-secondary">
            See How It Works
            <ArrowRight size={16} />
          </a>
        </div>

        {/* Hero Visual */}
        <div className="hero-visual">
          <div className="hero-browser">
            <div className="browser-dots">
              <span /><span /><span />
            </div>
            <div className="browser-url-bar">
              <Globe size={12} />
              <span>https://your-app.com</span>
            </div>
            <div className="browser-content">
              <div className="browser-prompt-demo">
                <div className="prompt-line typing-1">
                  <span className="prompt-prefix">→</span> Navigate to login page
                </div>
                <div className="prompt-line typing-2">
                  <span className="prompt-prefix">→</span> Enter email and password
                </div>
                <div className="prompt-line typing-3">
                  <span className="prompt-prefix">→</span> Click "Sign In" button
                </div>
                <div className="prompt-line typing-4">
                  <span className="prompt-prefix success">✓</span> Verify dashboard loads successfully
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="landing-features" id="features">
        <h2 className="section-heading">Why QA Tester?</h2>
        <p className="section-subheading">Everything you need to automate testing without code</p>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon" style={{ background: 'rgba(137, 180, 250, 0.12)', color: 'var(--blue)' }}>
              <Bot size={24} />
            </div>
            <h3>Natural Language Prompts</h3>
            <p>Simply describe what you want to test in plain English. No Selenium scripts, no complex locators.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ background: 'rgba(166, 227, 161, 0.12)', color: 'var(--green)' }}>
              <Zap size={24} />
            </div>
            <h3>Live Execution Streaming</h3>
            <p>Watch the AI agent navigate your website in real-time. See every click, every decision, as it happens.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ background: 'rgba(203, 166, 247, 0.12)', color: 'var(--purple)' }}>
              <Shield size={24} />
            </div>
            <h3>Self-Healing Agent</h3>
            <p>If a button changes from "Continue" to "Next", the agent figures it out automatically. No more brittle tests.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ background: 'rgba(249, 226, 175, 0.12)', color: 'var(--yellow)' }}>
              <Globe size={24} />
            </div>
            <h3>Test Any Website</h3>
            <p>Paste any URL — staging, production, localhost tunnels. The agent launches a real browser and gets to work.</p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="landing-how" id="how-it-works">
        <h2 className="section-heading">How It Works</h2>
        <p className="section-subheading">Three simple steps to automated testing</p>
        <div className="steps-grid">
          <div className="step-card">
            <div className="step-number">1</div>
            <h3>Paste Your URL</h3>
            <p>Enter the website you want to test. The live browser preview loads instantly so you can explore the app.</p>
          </div>
          <div className="step-connector"><ArrowRight size={20} /></div>
          <div className="step-card">
            <div className="step-number">2</div>
            <h3>Write Your Prompt</h3>
            <p>Describe the test flow in plain English: "Login, create a customer, and verify it appears in the list."</p>
          </div>
          <div className="step-connector"><ArrowRight size={20} /></div>
          <div className="step-card">
            <div className="step-number">3</div>
            <h3>Watch the Agent</h3>
            <p>The AI agent executes your test live. View screenshots, read its reasoning, and get a pass/fail result.</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="landing-cta">
        <div className="cta-card">
          <h2>Ready to Test Smarter?</h2>
          <p>Start testing your web applications with AI in under 30 seconds.</p>
          <button className="btn-hero-primary" onClick={handleSignIn}>
            <Sparkles size={18} />
            Launch Workbench
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div className="landing-logo" style={{ opacity: 0.6 }}>
            <div className="landing-logo-icon">
              <Zap size={16} />
            </div>
            <span>QA Tester</span>
          </div>
          <p className="text-muted" style={{ fontSize: '0.8rem' }}>Built with AI · Powered by Playwright & Gemini</p>
        </div>
      </footer>
    </div>
  );
}
