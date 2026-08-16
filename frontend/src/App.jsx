import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import GraphVisualizer from './components/GraphVisualizer';
import { Network, User, Target, Layers, Cpu, Sparkles, Database } from 'lucide-react';

const API_BASE = 'http://localhost:8000';

export default function App() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedRole, setSelectedRole] = useState('');

  const [gapData, setGapData] = useState(null);
  const [peerData, setPeerData] = useState(null);
  const [rawGraphData, setRawGraphData] = useState([]);
  const [stats, setStats] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'graph'

  // Fetch Metadata (Users & Roles) and Graph Stats
  useEffect(() => {
    async function fetchMetadataAndStats() {
      try {
        const [metaRes, statsRes] = await Promise.all([
          fetch(`${API_BASE}/api/metadata`),
          fetch(`${API_BASE}/api/stats`)
        ]);

        if (metaRes.ok) {
          const data = await metaRes.json();
          setUsers(data.users || []);
          setRoles(data.roles || []);

          if (data.users?.length) setSelectedUser(data.users[0].id);
          if (data.roles?.length) setSelectedRole(data.roles[0].id);
        }

        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }
      } catch (err) {
        setError('Could not connect to SkillGraph API backend.');
      }
    }
    fetchMetadataAndStats();
  }, []);

  // Fetch Analysis & Recommendations when selection changes
  useEffect(() => {
    if (!selectedUser || !selectedRole) return;

    async function loadAnalysis() {
      setLoading(true);
      setError(null);
      try {
        const [gapRes, peerRes, graphRes] = await Promise.all([
          fetch(`${API_BASE}/api/users/${selectedUser}/gap-analysis/${selectedRole}`),
          fetch(`${API_BASE}/api/users/${selectedUser}/recommendations`),
          fetch(`${API_BASE}/api/graph`)
        ]);

        if (!gapRes.ok || !peerRes.ok || !graphRes.ok) {
          throw new Error('Failed to fetch graph database queries.');
        }

        const gap = await gapRes.json();
        const peer = await peerRes.json();
        const graph = await graphRes.json();

        setGapData(gap);
        setPeerData(peer);
        setRawGraphData(graph.graph || []);
      } catch (err) {
        setError(err.message || 'Error executing graph traversals.');
      } finally {
        setLoading(false);
      }
    }

    loadAnalysis();
  }, [selectedUser, selectedRole]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-emerald-500 to-blue-600 rounded-xl shadow-lg shadow-emerald-500/20">
              <Network className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                  SkillGraph
                </h1>
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-950/80 border border-emerald-800 text-emerald-300 rounded-full flex items-center gap-1">
                  <Database className="w-3 h-3" /> CognoDB Powered
                </span>
              </div>
              <p className="text-xs text-slate-400">Multi-Hop Career & Skill Gap Analytics Engine</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex bg-slate-950 p-1.5 rounded-xl border border-slate-800 shadow-inner">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition ${
                activeTab === 'dashboard'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Skill Gap Dashboard
            </button>
            <button
              onClick={() => setActiveTab('graph')}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition ${
                activeTab === 'graph'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Interactive Graph Explorer
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-7xl mx-auto px-6 py-8 flex-1 w-full space-y-8">
        {/* Metric Badges Banner */}
        {stats && (
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl flex items-center gap-3">
              <div className="p-2.5 bg-blue-950/80 text-blue-400 rounded-lg border border-blue-800/50">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">Total Graph Nodes</p>
                <p className="text-lg font-bold text-slate-100">{stats.totalNodes || 0}</p>
              </div>
            </div>

            <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl flex items-center gap-3">
              <div className="p-2.5 bg-emerald-950/80 text-emerald-400 rounded-lg border border-emerald-800/50">
                <Network className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">Typed Relationships</p>
                <p className="text-lg font-bold text-slate-100">{stats.totalRelationships || 0}</p>
              </div>
            </div>

            <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl flex items-center gap-3">
              <div className="p-2.5 bg-purple-950/80 text-purple-400 rounded-lg border border-purple-800/50">
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">Candidates & Roles</p>
                <p className="text-lg font-bold text-slate-100">
                  {stats.userCount || 0} Users / {stats.roleCount || 0} Roles
                </p>
              </div>
            </div>

            <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl flex items-center gap-3">
              <div className="p-2.5 bg-amber-950/80 text-amber-400 rounded-lg border border-amber-800/50">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">Skills & Courses</p>
                <p className="text-lg font-bold text-slate-100">
                  {stats.skillCount || 0} Skills / {stats.courseCount || 0} Courses
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Controls Bar */}
        <section className="p-6 bg-slate-900/80 border border-slate-800 rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-6 shadow-xl">
          {/* User Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-400" /> Select User Profile:
            </label>
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} — ({u.title})
                </option>
              ))}
            </select>
          </div>

          {/* Role Target Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Target className="w-4 h-4 text-purple-400" /> Select Target Career Goal:
            </label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title} ({r.department})
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Dynamic Tab Views */}
        {activeTab === 'dashboard' ? (
          <Dashboard gapData={gapData} peerData={peerData} loading={loading} error={error} />
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-200">Force-Directed Node Web</h2>
              <span className="text-xs text-slate-500">Drag nodes around to inspect graph relationships in real-time</span>
            </div>
            <GraphVisualizer rawData={rawGraphData} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500 space-y-1">
        <p>SkillGraph · Wexa AI CognoDB Candidate Assignment Deliverable</p>
        <p className="text-slate-600">Built with CognoDB Cloud (openCypher over Bolt protocol), FastAPI, and React</p>
      </footer>
    </div>
  );
}