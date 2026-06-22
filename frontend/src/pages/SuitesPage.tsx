import { useState, useRef, useEffect } from 'react';
import { Play, Folder, FileText, Plus, Clock, CheckCircle2, XCircle, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import MeshBackground from '../components/MeshBackground';

interface Suite {
  id: string;
  name: string;
  description: string;
  tags: string[];
  plans: TestPlan[];
}

interface TestPlan {
  id: string;
  suiteId: string;
  name: string;
  goal: string;
  startUrl: string;
  tags: string[];
}

interface AgentRun {
  id: string;
  planId: string;
  status: string;
  success: boolean | null;
  durationMs: number | null;
  createdAt: string;
}

export default function SuitesPage() {
  const [suites, setSuites] = useState<Suite[]>([]);
  const [selectedSuite, setSelectedSuite] = useState<Suite | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<TestPlan | null>(null);
  const [planRuns, setPlanRuns] = useState<AgentRun[]>([]);
  
  // Modals
  const [isSuiteModalOpen, setIsSuiteModalOpen] = useState(false);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);

  // Forms
  const [suiteForm, setSuiteForm] = useState({ name: '', description: '', tags: '' });
  const [planForm, setPlanForm] = useState({ name: '', goal: '', startUrl: '', tags: '' });

  const rootRef = useRef<HTMLDivElement>(null);

  // Spotlight effect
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

  useEffect(() => {
    fetchSuites();
  }, []);

  const fetchSuites = async () => {
    try {
      const res = await fetch('http://localhost:3001/suites');
      const data = await res.json();
      setSuites(data);
    } catch (e) {
      toast.error('Failed to load suites');
    }
  };

  const fetchPlanRuns = async (planId: string) => {
    try {
      const res = await fetch(`http://localhost:3001/plans/${planId}/runs`);
      const data = await res.json();
      setPlanRuns(data);
    } catch (e) {
      toast.error('Failed to load plan runs');
    }
  };

  const handleCreateSuite = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3001/suites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: suiteForm.name,
          description: suiteForm.description,
          tags: suiteForm.tags.split(',').map(t => t.trim()).filter(Boolean)
        })
      });
      if (res.ok) {
        toast.success('Suite created');
        setIsSuiteModalOpen(false);
        setSuiteForm({ name: '', description: '', tags: '' });
        fetchSuites();
      }
    } catch (e) {
      toast.error('Failed to create suite');
    }
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSuite) return;
    try {
      const res = await fetch('http://localhost:3001/plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: planForm.name,
          goal: planForm.goal,
          startUrl: planForm.startUrl,
          suiteId: selectedSuite.id,
          tags: planForm.tags.split(',').map(t => t.trim()).filter(Boolean)
        })
      });
      if (res.ok) {
        toast.success('Plan created');
        setIsPlanModalOpen(false);
        setPlanForm({ name: '', goal: '', startUrl: '', tags: '' });
        fetchSuites();
      }
    } catch (e) {
      toast.error('Failed to create plan');
    }
  };

  const handleRunSuite = async (suiteId: string) => {
    try {
      toast.success('Queuing full suite execution...');
      const res = await fetch(`http://localhost:3001/suites/${suiteId}/run`, { method: 'POST' });
      if (res.ok) {
        toast.success('Suite dispatched to worker queue!');
      } else {
        toast.error('Failed to run suite');
      }
    } catch (e) {
      toast.error('Failed to run suite');
    }
  };

  const handleRunPlan = async (planId: string) => {
    try {
      toast.success('Queuing test plan...');
      const res = await fetch(`http://localhost:3001/plans/${planId}/run`, { method: 'POST' });
      if (res.ok) {
        toast.success('Plan dispatched to worker queue!');
        fetchPlanRuns(planId);
      } else {
        toast.error('Failed to run plan');
      }
    } catch (e) {
      toast.error('Failed to run plan');
    }
  };

  const selectPlan = (plan: TestPlan, suite: Suite) => {
    setSelectedSuite(suite);
    setSelectedPlan(plan);
    fetchPlanRuns(plan.id);
  };

  return (
    <div className="relative min-h-screen bg-black text-white font-sans overflow-hidden" ref={rootRef}>
      <MeshBackground />
      
      <div className="relative z-10 flex h-screen p-6 gap-6">
        
        {/* Left Sidebar - Suites List */}
        <div className="w-80 flex flex-col gap-4">
          <div className="wb-glass p-5 rounded-2xl border border-white/10 bg-black/40 backdrop-blur-xl shadow-2xl flex flex-col h-full">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-xl font-semibold tracking-tight text-white/90">Test Suites</h1>
              <button 
                onClick={() => setIsSuiteModalOpen(true)}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
              >
                <Plus size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
              {suites.map(suite => (
                <div key={suite.id} className="space-y-1">
                  <div 
                    onClick={() => { setSelectedSuite(suite); setSelectedPlan(null); }}
                    className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all border border-transparent ${
                      selectedSuite?.id === suite.id && !selectedPlan 
                        ? 'bg-purple-500/10 border-purple-500/30 text-white shadow-[0_0_15px_rgba(168,85,247,0.15)]' 
                        : 'hover:bg-white/5 text-white/70 hover:text-white'
                    }`}
                  >
                    <Folder size={18} className={selectedSuite?.id === suite.id && !selectedPlan ? 'text-purple-400' : 'text-white/40'} />
                    <span className="font-medium truncate">{suite.name}</span>
                  </div>
                  
                  <div className="pl-6 space-y-1">
                    {suite.plans.map(plan => (
                      <div 
                        key={plan.id}
                        onClick={() => selectPlan(plan, suite)}
                        className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-all border border-transparent text-sm ${
                          selectedPlan?.id === plan.id 
                            ? 'bg-blue-500/10 border-blue-500/30 text-white shadow-[0_0_15px_rgba(59,130,246,0.15)]' 
                            : 'hover:bg-white/5 text-white/60 hover:text-white/90'
                        }`}
                      >
                        <FileText size={14} className={selectedPlan?.id === plan.id ? 'text-blue-400' : 'text-white/30'} />
                        <span className="truncate">{plan.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {suites.length === 0 && (
                <div className="text-center p-6 text-white/40 text-sm">
                  No suites created yet.<br/>Click + to start.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col">
          {!selectedSuite && !selectedPlan && (
            <div className="flex-1 wb-glass rounded-2xl border border-white/10 bg-black/40 backdrop-blur-xl flex items-center justify-center text-white/40 shadow-2xl">
              <div className="text-center space-y-4">
                <Folder size={48} className="mx-auto text-white/20" />
                <p>Select a suite or test plan to view details</p>
              </div>
            </div>
          )}

          {/* Suite View */}
          {selectedSuite && !selectedPlan && (
            <div className="flex-1 wb-glass rounded-2xl border border-white/10 bg-black/40 backdrop-blur-xl shadow-2xl p-8 flex flex-col">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-white/90 tracking-tight mb-2">{selectedSuite.name}</h2>
                  <p className="text-white/50 max-w-2xl">{selectedSuite.description || 'No description provided.'}</p>
                  {selectedSuite.tags.length > 0 && (
                    <div className="flex gap-2 mt-4">
                      {selectedSuite.tags.map(tag => (
                        <span key={tag} className="px-2 py-1 rounded bg-white/5 text-white/60 text-xs border border-white/10">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <button 
                  onClick={() => handleRunSuite(selectedSuite.id)}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-medium transition-all shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_30px_rgba(147,51,234,0.5)] border border-purple-400/30"
                >
                  <Play size={18} fill="currentColor" />
                  Run Full Suite
                </button>
              </div>

              <div className="flex items-center justify-between mb-4 mt-8 border-b border-white/10 pb-4">
                <h3 className="text-xl font-semibold text-white/80">Test Plans</h3>
                <button 
                  onClick={() => setIsPlanModalOpen(true)}
                  className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 transition-colors border border-white/10"
                >
                  <Plus size={16} /> Add Plan
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {selectedSuite.plans.map(plan => (
                  <div key={plan.id} onClick={() => selectPlan(plan, selectedSuite)} className="p-5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 cursor-pointer transition-colors group">
                    <h4 className="font-medium text-white/90 mb-1 group-hover:text-blue-400 transition-colors">{plan.name}</h4>
                    <p className="text-sm text-white/50 truncate mb-3">{plan.startUrl}</p>
                    <div className="text-xs text-white/40 line-clamp-2">{plan.goal}</div>
                  </div>
                ))}
                {selectedSuite.plans.length === 0 && (
                  <div className="col-span-full text-center py-12 text-white/30 border border-dashed border-white/10 rounded-xl">
                    No test plans in this suite yet.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Plan View */}
          {selectedPlan && (
            <div className="flex-1 wb-glass rounded-2xl border border-white/10 bg-black/40 backdrop-blur-xl shadow-2xl p-8 flex flex-col h-full overflow-hidden">
              <div className="flex justify-between items-start mb-8 flex-shrink-0">
                <div>
                  <div className="flex items-center gap-2 text-white/40 mb-2">
                    <Folder size={14} />
                    <span className="text-sm cursor-pointer hover:text-white transition-colors" onClick={() => setSelectedPlan(null)}>{selectedSuite?.name}</span>
                    <span>/</span>
                    <span className="text-sm text-white/70">{selectedPlan.name}</span>
                  </div>
                  <h2 className="text-3xl font-bold text-white/90 tracking-tight mb-4">{selectedPlan.name}</h2>
                  <div className="bg-white/5 border border-white/10 p-4 rounded-xl text-sm font-mono text-blue-300/80 mb-3 break-all">
                    {selectedPlan.startUrl}
                  </div>
                  <div className="text-white/60 text-sm whitespace-pre-wrap max-w-3xl leading-relaxed">
                    {selectedPlan.goal}
                  </div>
                </div>
                <button 
                  onClick={() => handleRunPlan(selectedPlan.id)}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)] border border-blue-400/30"
                >
                  <Play size={18} fill="currentColor" />
                  Run Test
                </button>
              </div>

              <h3 className="text-xl font-semibold text-white/80 mb-4 border-b border-white/10 pb-4 flex-shrink-0">Execution History</h3>
              
              <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                <div className="space-y-3">
                  {planRuns.map(run => (
                    <div key={run.id} className="flex items-center justify-between p-4 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/5 transition-colors">
                      <div className="flex items-center gap-4">
                        {run.status === 'queued' || run.status === 'running' ? (
                          <Clock className="text-yellow-400/80 animate-pulse" size={20} />
                        ) : run.success ? (
                          <CheckCircle2 className="text-green-400/80" size={20} />
                        ) : (
                          <XCircle className="text-red-400/80" size={20} />
                        )}
                        <div>
                          <div className="text-sm font-medium text-white/80 capitalize">{run.status}</div>
                          <div className="text-xs text-white/40">{new Date(run.createdAt).toLocaleString()}</div>
                        </div>
                      </div>
                      <div className="text-sm font-mono text-white/50">
                        {run.durationMs ? `${(run.durationMs / 1000).toFixed(1)}s` : '--'}
                      </div>
                    </div>
                  ))}
                  {planRuns.length === 0 && (
                    <div className="text-center py-12 text-white/30">
                      No executions recorded yet.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {isSuiteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="wb-glass w-full max-w-md bg-black/80 border border-white/10 p-6 rounded-2xl shadow-2xl">
            <h3 className="text-xl font-semibold text-white mb-4">Create Test Suite</h3>
            <form onSubmit={handleCreateSuite} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-white/50 mb-1">Name</label>
                <input required autoFocus value={suiteForm.name} onChange={e => setSuiteForm({...suiteForm, name: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-purple-500/50" />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/50 mb-1">Description</label>
                <textarea rows={3} value={suiteForm.description} onChange={e => setSuiteForm({...suiteForm, description: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-purple-500/50" />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/50 mb-1">Tags (comma separated)</label>
                <input value={suiteForm.tags} onChange={e => setSuiteForm({...suiteForm, tags: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-purple-500/50" placeholder="e.g. smoke, auth" />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsSuiteModalOpen(false)} className="px-4 py-2 rounded-lg text-white/60 hover:text-white transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-medium transition-colors">Create Suite</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isPlanModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="wb-glass w-full max-w-2xl bg-black/80 border border-white/10 p-6 rounded-2xl shadow-2xl">
            <h3 className="text-xl font-semibold text-white mb-4">Add Test Plan to {selectedSuite?.name}</h3>
            <form onSubmit={handleCreatePlan} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-white/50 mb-1">Name</label>
                <input required autoFocus value={planForm.name} onChange={e => setPlanForm({...planForm, name: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-blue-500/50" />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/50 mb-1">Start URL</label>
                <input required type="url" value={planForm.startUrl} onChange={e => setPlanForm({...planForm, startUrl: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white font-mono text-sm focus:outline-none focus:border-blue-500/50" placeholder="https://" />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/50 mb-1">Agent Goal (Natural Language)</label>
                <textarea required rows={4} value={planForm.goal} onChange={e => setPlanForm({...planForm, goal: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-blue-500/50" placeholder="e.g. Navigate to the login page, sign in with test@example.com / password123, and assert that 'Dashboard' appears." />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsPlanModalOpen(false)} className="px-4 py-2 rounded-lg text-white/60 hover:text-white transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors">Save Plan</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
