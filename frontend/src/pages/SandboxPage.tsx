import { useState, useRef, useEffect } from 'react';
import { Globe, Play, Loader2, Link2, Square, CheckCircle2, Circle, XCircle, ChevronLeft, Video } from 'lucide-react';
import toast from 'react-hot-toast';
import MeshBackground from '../components/MeshBackground';

interface LogEvent {
  type: 'log' | 'screenshot' | 'success' | 'error';
  message?: string;
  data?: string;
  timestamp?: string;
}

interface TimelineStep {
  label: string;
  status: 'done' | 'active' | 'pending' | 'error';
}

export default function SandboxPage() {
  const [url, setUrl] = useState('');
  const [connected, setConnected] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [executing, setExecuting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [logs, setLogs] = useState<LogEvent[]>([]);
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [frames, setFrames] = useState<string[]>([]);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState('0:00');
  const [passCount, setPassCount] = useState(0);
  const [failCount, setFailCount] = useState(0);
  const [timeline, setTimeline] = useState<TimelineStep[]>([]);
  const eventSourceRef = useRef<EventSource | null>(null);
  
  const logsEndRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // Timer
  useEffect(() => {
    if (!startTime || !executing) return;
    const interval = setInterval(() => {
      const s = Math.floor((Date.now() - startTime) / 1000);
      setElapsed(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime, executing]);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // Per-card spotlight — each glass panel tracks the pointer so the mesh glow
  // appears to continue inside the card surface. One delegated listener updates
  // the --spot-x/--spot-y vars on whichever .wb-glass card is under the cursor.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const handleSpot = (e: PointerEvent) => {
      const card = (e.target as HTMLElement | null)?.closest<HTMLElement>('.wb-glass');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    };

    root.addEventListener('pointermove', handleSpot);
    return () => root.removeEventListener('pointermove', handleSpot);
  }, []);

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    let targetUrl = url;
    if (!targetUrl.startsWith('http')) {
      targetUrl = 'https://' + targetUrl;
      setUrl(targetUrl);
    }
    setConnected(true);
    setScreenshot(null);
    setLogs([]);
    setFrames([]);
    setCompleted(false);
    setPassCount(0);
    setFailCount(0);
    setTimeline([]);
  };

  const handleStop = () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    setExecuting(false);
    setLogs(prev => [...prev, { type: 'error', message: 'Agent stopped by user.', timestamp: new Date().toLocaleTimeString() }]);
  };

  const handleRun = () => {
    if (!prompt) {
      toast.error('Please enter a test prompt');
      return;
    }

    setExecuting(true);
    setCompleted(false);
    setPassCount(0);
    setFailCount(0);
    setStartTime(Date.now());
    setFrames([]);
    setLogs([{ type: 'log', message: 'Initializing agent session...', timestamp: new Date().toLocaleTimeString() }]);
    setTimeline([
      { label: 'Connecting to browser', status: 'active' },
      { label: 'Scanning interactive elements', status: 'pending' },
      { label: 'Executing test steps', status: 'pending' },
      { label: 'Verifying results', status: 'pending' },
      { label: 'Run complete', status: 'pending' },
    ]);

    const es = new EventSource(`/api/sandbox/stream?url=${encodeURIComponent(url)}&prompt=${encodeURIComponent(prompt)}`);
    eventSourceRef.current = es;

    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as LogEvent;
        const ts = new Date().toLocaleTimeString();

        if (data.type === 'screenshot' && data.data) {
          const src = `data:image/jpeg;base64,${data.data}`;
          setScreenshot(src);
          setFrames(prev => [...prev.slice(-7), src]);
          // Progress timeline
          setTimeline(prev => {
            const next = [...prev];
            const activeIdx = next.findIndex(s => s.status === 'active');
            if (activeIdx >= 0 && activeIdx < next.length - 1) {
              next[activeIdx].status = 'done';
              next[activeIdx + 1].status = 'active';
            }
            return next;
          });
        } else if (data.type === 'log') {
          setLogs(prev => [...prev, { ...data, timestamp: ts }]);
        } else if (data.type === 'success') {
          setLogs(prev => [...prev, { ...data, timestamp: ts }]);
          setPassCount(p => p + 1);
          setTimeline(prev => prev.map(s => ({ ...s, status: 'done' as const })));
          es.close();
          setExecuting(false);
          setCompleted(true);
          toast.success('Test Completed Successfully');
        } else if (data.type === 'error') {
          setLogs(prev => [...prev, { ...data, timestamp: ts }]);
          setFailCount(f => f + 1);
          setTimeline(prev => {
            const next = [...prev];
            const activeIdx = next.findIndex(s => s.status === 'active');
            if (activeIdx >= 0) {
              next[activeIdx].status = 'error';
            }
            return next;
          });
          es.close();
          setExecuting(false);
          setCompleted(true);
          toast.error(`Test Failed: ${data.message}`);
        }
      } catch (e) {
        console.error('Failed to parse SSE message', e);
      }
    };

    es.onerror = () => {
      es.close();
      setExecuting(false);
      setCompleted(true);
      setLogs(prev => [...prev, { type: 'error', message: 'Connection to Agent lost.', timestamp: new Date().toLocaleTimeString() }]);
      toast.error('Agent connection lost');
    };
  };

  const getHostname = (u: string) => { try { return new URL(u).hostname; } catch { return u; } };

  return (
    <div className="wb-root" ref={rootRef}>
      {/* Canvas jittered-triangle mesh: particles, drifting blobs, cursor light-up */}
      <MeshBackground />

      {/* Top Bar */}
      <header className="wb-topbar">
        <div className="wb-topbar-left">
          <button className="wb-back-btn" onClick={() => window.history.back()}>
            <ChevronLeft size={18} />
          </button>
          <span className="wb-breadcrumb">
            <span className="wb-breadcrumb-muted">Workbench</span>
            {connected && <> / <span className="wb-breadcrumb-name">{getHostname(url)}</span></>}
          </span>
        </div>
        <div className="wb-topbar-right">
          {executing && (
            <span className="wb-status-badge wb-status-executing">
              <Loader2 size={12} className="spin" />
              Agent executing
            </span>
          )}
          {completed && !executing && failCount === 0 && (
            <span className="wb-status-badge wb-status-pass">
              <CheckCircle2 size={12} />
              Passed
            </span>
          )}
          {completed && !executing && failCount > 0 && (
            <span className="wb-status-badge wb-status-fail">
              <XCircle size={12} />
              Failed
            </span>
          )}
          {executing && (
            <button className="wb-stop-btn" onClick={handleStop}>
              <Square size={14} />
              Stop
            </button>
          )}
        </div>
      </header>

      {/* Main Split */}
      <div className="wb-main">

        {/* ═══════ LEFT PANEL ═══════ */}
        <div className="wb-left">

          {/* Target URL */}
          <div className="wb-section wb-glass">
            <div className="wb-section-label">TARGET URL</div>
            <form onSubmit={handleConnect} className="wb-url-row">
              <div className="wb-url-input-wrap">
                <Globe size={14} className="wb-url-icon" />
                <input
                  type="text"
                  placeholder="https://example.com"
                  value={url}
                  onChange={e => setUrl(e.target.value)}
                  disabled={executing}
                  className="wb-url-input"
                />
              </div>
              <button type="submit" className="wb-connect-btn" disabled={executing || !url}>
                Connect
              </button>
            </form>
            {connected && (
              <div className="wb-connected-badge">
                <CheckCircle2 size={12} />
                Connected · session live · viewport 1280×720
              </div>
            )}
          </div>

          {/* Test Instruction */}
          <div className="wb-section wb-glass" style={{ opacity: connected ? 1 : 0.4, pointerEvents: connected ? 'auto' : 'none' }}>
            <div className="wb-section-label">TEST INSTRUCTION</div>
            <textarea
              className="wb-prompt-input"
              placeholder='Add the "Aurora Runner" to the cart, proceed through guest checkout...'
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              disabled={!connected || executing}
            />
            <button
              className="wb-execute-btn"
              onClick={handleRun}
              disabled={!connected || executing || !prompt}
            >
              {executing ? (
                <><Loader2 size={16} className="spin" /> Agent Running...</>
              ) : (
                <><Play size={16} /> Execute Agent</>
              )}
            </button>
          </div>

          {/* Reasoning Log */}
          <div className="wb-section wb-log-section wb-glass">
            <div className="wb-log-header">
              <span className="wb-section-label" style={{ marginBottom: 0 }}>reasoning.log</span>
              {executing && <span className="wb-thinking-badge">● thinking</span>}
            </div>
            <div className="wb-log-body">
              {logs.length === 0 && <div className="wb-log-empty">Waiting for execution...</div>}
              {logs.map((log, i) => (
                <div key={i} className={`wb-log-line ${log.type === 'error' ? 'wb-log-error' : log.type === 'success' ? 'wb-log-success' : ''}`}>
                  <span className="wb-log-ts">{log.timestamp || ''}</span>
                  <span className="wb-log-sym">{log.type === 'success' ? '✓' : log.type === 'error' ? '✗' : '›'}</span>
                  <span className="wb-log-msg">{log.message}</span>
                </div>
              ))}
              <div ref={logsEndRef} />
            </div>
          </div>

          {/* Execution Timeline */}
          {timeline.length > 0 && (
            <div className="wb-section wb-glass">
              <div className="wb-section-label">EXECUTION TIMELINE</div>
              <div className="wb-timeline">
                {timeline.map((step, i) => (
                  <div key={i} className={`wb-timeline-item wb-tl-${step.status}`}>
                    {step.status === 'done' ? <CheckCircle2 size={14} /> : 
                     step.status === 'error' ? <XCircle size={14} /> :
                     step.status === 'active' ? <Loader2 size={14} className="spin" /> : 
                     <Circle size={14} />}
                    <span>{step.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stats Bar */}
          {completed && (
            <div className="wb-stats-bar">
              <div className="wb-stat wb-stat-pass wb-glass">
                <span className="wb-stat-val">{passCount}</span>
                <span className="wb-stat-lbl">Passed</span>
              </div>
              <div className="wb-stat wb-stat-fail wb-glass">
                <span className="wb-stat-val">{failCount}</span>
                <span className="wb-stat-lbl">Failed</span>
              </div>
              <div className="wb-stat wb-stat-time wb-glass">
                <span className="wb-stat-val">{elapsed}</span>
                <span className="wb-stat-lbl">Duration</span>
              </div>
            </div>
          )}
        </div>

        {/* ═══════ RIGHT PANEL ═══════ */}
        <div className="wb-right">
          {/* Browser chrome */}
          <div className="wb-browser wb-glass">
            <div className="wb-browser-topbar">
              <div className="wb-browser-dots">
                <span className="dot-r" /><span className="dot-y" /><span className="dot-g" />
              </div>
              {connected && (
                <div className="wb-browser-url">
                  <Globe size={11} />
                  <span>{getHostname(url)}</span>
                </div>
              )}
              {executing && (
                <div className="wb-browser-action-badge">
                  <Loader2 size={11} className="spin" />
                  Scanning interactive elements
                </div>
              )}
              {connected && !executing && !completed && (
                <div className="wb-recording-badge">
                  <Video size={11} />
                  recording
                </div>
              )}
            </div>

            <div className="wb-browser-viewport">
              {!connected ? (
                <div className="wb-browser-empty">
                  <Link2 size={36} />
                  <p>Enter a URL and click Connect</p>
                </div>
              ) : executing && screenshot ? (
                <img src={screenshot} alt="Live" className="wb-browser-img" />
              ) : executing && !screenshot ? (
                <div className="wb-browser-empty">
                  <Loader2 size={36} className="spin" />
                  <p>Waiting for visual stream...</p>
                </div>
              ) : screenshot ? (
                <img src={screenshot} alt="Result" className="wb-browser-img" />
              ) : (
                <iframe
                  src={url}
                  className="wb-browser-iframe"
                  sandbox="allow-same-origin allow-scripts allow-forms"
                  title="Exploration View"
                />
              )}
            </div>
          </div>

          {/* Live Frames */}
          {frames.length > 0 && (
            <div className="wb-frames">
              <div className="wb-section-label">LIVE FRAMES</div>
              <div className="wb-frames-strip">
                {frames.map((f, i) => (
                  <img key={i} src={f} alt={`Frame ${i}`} className="wb-frame-thumb" />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
