'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import {
  KanbanSquare,
  Plus,
  DollarSign,
  User,
  CheckCircle2,
  XCircle,
  Settings,
  Eye,
  SlidersHorizontal,
} from 'lucide-react';

export default function PipelinePage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const activeTenant = user?.tenants?.[0];

  const [activeTab, setActiveTab] = useState<'board' | 'settings'>('board');
  const [pipelines, setPipelines] = useState<any[]>([]);
  const [activePipelineId, setActivePipelineId] = useState<string>('');
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Opportunity Form Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [value, setValue] = useState('');
  const [source, setSource] = useState('manual');
  const [selectedStageId, setSelectedStageId] = useState('');
  const [contactId, setContactId] = useState('');
  const [contacts, setContacts] = useState<any[]>([]);

  // Mark Lost Modal
  const [showLostModal, setShowLostModal] = useState(false);
  const [selectedOppId, setSelectedOppId] = useState('');
  const [lostReason, setLostReason] = useState('');

  const fetchPipelines = async () => {
    if (!activeTenant?.tenantId) return;
    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/pipelines`);
      const data = await res.json();
      if (data.pipelines && data.pipelines.length > 0) {
        setPipelines(data.pipelines);
        if (!activePipelineId) {
          const defaultP = data.pipelines.find((p: any) => p.isDefault) || data.pipelines[0];
          setActivePipelineId(defaultP.id);
        }
      }
    } catch (err) {
      console.error('Failed to fetch pipelines:', err);
    }
  };

  const fetchOpportunities = async () => {
    if (!activeTenant?.tenantId || !activePipelineId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/opportunities?pipelineId=${activePipelineId}`);
      const data = await res.json();
      if (data.opportunities) {
        setOpportunities(data.opportunities);
      }
    } catch (err) {
      console.error('Failed to fetch opportunities:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchContacts = async () => {
    if (!activeTenant?.tenantId) return;
    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/contacts`);
      const data = await res.json();
      if (data.contacts) setContacts(data.contacts);
    } catch (err) {
      console.error('Failed to fetch contacts:', err);
    }
  };

  useEffect(() => {
    fetchPipelines();
    fetchContacts();
  }, [activeTenant?.tenantId]);

  useEffect(() => {
    fetchOpportunities();
  }, [activeTenant?.tenantId, activePipelineId]);

  const activePipeline = pipelines.find((p) => p.id === activePipelineId) || pipelines[0];
  const stages = activePipeline?.stages || [];

  const handleMoveStage = async (opportunityId: string, targetStageId: string) => {
    if (!activeTenant?.tenantId) return;
    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/opportunities/${opportunityId}/stage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetStageId }),
      });

      const data = await res.json();
      if (data.success) {
        fetchOpportunities();
      } else {
        alert(data.error || 'Failed to move stage');
      }
    } catch (err) {
      console.error('Error moving stage:', err);
    }
  };

  const handleUpdateStatus = async (opportunityId: string, status: 'WON' | 'LOST' | 'OPEN', reason?: string) => {
    if (!activeTenant?.tenantId) return;
    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/opportunities/${opportunityId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, lostReason: reason }),
      });

      const data = await res.json();
      if (data.success) {
        setShowLostModal(false);
        setLostReason('');
        fetchOpportunities();
      } else {
        alert(data.error || 'Failed to update status');
      }
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const handleCreateOpportunity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTenant?.tenantId || !title || !selectedStageId) return;

    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/opportunities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          value,
          source,
          contactId: contactId || undefined,
          pipelineId: activePipelineId,
          stageId: selectedStageId,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setShowAddModal(false);
        setTitle('');
        setValue('');
        setSource('manual');
        setContactId('');
        fetchOpportunities();
      } else {
        alert(data.error || 'Failed to create opportunity');
      }
    } catch (err) {
      console.error('Error creating opportunity:', err);
    }
  };

  return (
    <div className="space-y-3">
      {/* Top Header & Secondary Tabs */}
      <div className="bg-white border border-slate-200 rounded-lg p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <KanbanSquare className="w-5 h-5 text-sky-600" />
            <h1 className="text-base font-bold text-slate-900">Opportunities Board</h1>
          </div>

          <div className="flex items-center gap-1 border-l border-slate-200 pl-4 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('board')}
              className={`px-3 py-1 rounded transition-colors ${
                activeTab === 'board' ? 'bg-sky-50 text-sky-700 font-bold border border-sky-200' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Kanban Board
            </button>
            <Link
              href="/settings/pipelines"
              className="px-3 py-1 text-slate-600 hover:bg-slate-100 rounded transition-colors"
            >
              Pipelines Settings
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {pipelines.length > 0 && (
            <select
              value={activePipelineId}
              onChange={(e) => setActivePipelineId(e.target.value)}
              className="bg-slate-50 border border-slate-300 text-xs font-bold text-slate-800 py-1 px-2.5 rounded cursor-pointer focus:ring-1 focus:ring-sky-500"
            >
              {pipelines.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} {p.isDefault ? '(Default)' : ''}
                </option>
              ))}
            </select>
          )}

          <button
            onClick={() => {
              if (stages.length > 0) setSelectedStageId(stages[0].id);
              setShowAddModal(true);
            }}
            className="flex items-center gap-1 px-3 py-1 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> New Opportunity
          </button>
        </div>
      </div>

      {/* Full Viewport Kanban Board */}
      {loading ? (
        <div className="py-12 text-center text-xs text-slate-500">Loading Kanban pipeline board...</div>
      ) : stages.length === 0 ? (
        <div className="p-8 text-center text-xs text-slate-500">
          No stages configured for this pipeline. Please configure stages in <Link href="/settings/pipelines" className="text-sky-600 underline font-semibold">Pipelines Settings</Link>.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 overflow-x-auto pb-4">
          {stages.map((stage: any) => {
            const stageOpps = opportunities.filter((o) => o.stageId === stage.id);
            const stageTotal = stageOpps.reduce((acc, curr) => acc + Number(curr.value), 0);

            return (
              <div key={stage.id} className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 flex flex-col min-h-[550px] shadow-sm">
                {/* Stage Column Summary Header */}
                <div className="border-b border-slate-200 pb-2 mb-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900 uppercase tracking-wider">{stage.name}</span>
                    <span className="text-[10px] font-mono font-bold bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded-full">
                      {stageOpps.length}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono font-semibold mt-0.5">
                    Total: ${stageTotal.toFixed(2)} USD
                  </div>
                </div>

                {/* Opportunity Cards List */}
                <div className="space-y-2 flex-1 overflow-y-auto">
                  {stageOpps.map((opp: any) => (
                    <div
                      key={opp.id}
                      className={`bg-white border rounded-lg p-2.5 shadow-sm transition-all space-y-2 ${
                        opp.status === 'WON'
                          ? 'border-emerald-300 ring-1 ring-emerald-100 bg-emerald-50/20'
                          : opp.status === 'LOST'
                          ? 'border-red-200 bg-red-50/20'
                          : 'border-slate-200 hover:border-sky-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <Link href={`/opportunities/${opp.id}`} className="font-bold text-xs text-slate-900 hover:text-sky-600 hover:underline line-clamp-2">
                          {opp.title}
                        </Link>
                        <span className="font-bold text-emerald-700 font-mono text-xs flex-shrink-0">
                          ${Number(opp.value).toFixed(2)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-600">
                        {opp.contact ? (
                          <div className="flex items-center gap-1 truncate">
                            <User className="w-3 h-3 text-slate-400" />
                            <span className="font-medium truncate">{opp.contact.firstName} {opp.contact.lastName}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic text-[10px]">No Contact</span>
                        )}

                        <span className="text-[9px] font-mono bg-purple-50 text-purple-700 px-1 py-0.2 rounded border border-purple-200 font-semibold flex-shrink-0">
                          {opp.source || 'manual'}
                        </span>
                      </div>

                      {opp.status === 'LOST' && opp.lostReason && (
                        <div className="text-[10px] text-red-600 italic bg-red-50 p-1 rounded border border-red-100">
                          Lost Reason: {opp.lostReason}
                        </div>
                      )}

                      {/* Supported Quick Actions ONLY */}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1 text-[10px]">
                        <select
                          value={opp.stageId}
                          onChange={(e) => handleMoveStage(opp.id, e.target.value)}
                          className="bg-slate-50 border border-slate-200 rounded px-1 py-0.5 text-[10px] text-slate-700 focus:outline-none"
                        >
                          {stages.map((s: any) => (
                            <option key={s.id} value={s.id}>
                              Move to: {s.name}
                            </option>
                          ))}
                        </select>

                        <div className="flex items-center gap-1">
                          <Link
                            href={`/opportunities/${opp.id}`}
                            className="p-1 text-slate-500 hover:text-sky-600 transition-colors"
                            title="Open Opportunity Detail"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>

                          {opp.status !== 'WON' && (
                            <button
                              onClick={() => handleUpdateStatus(opp.id, 'WON')}
                              className="px-1 py-0.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-300 rounded font-semibold text-[10px] flex items-center gap-0.5"
                              title="Mark Opportunity Won"
                            >
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Won
                            </button>
                          )}

                          {opp.status !== 'LOST' && (
                            <button
                              onClick={() => {
                                setSelectedOppId(opp.id);
                                setShowLostModal(true);
                              }}
                              className="px-1 py-0.5 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 rounded font-semibold text-[10px] flex items-center gap-0.5"
                              title="Mark Opportunity Lost"
                            >
                              <XCircle className="w-3 h-3 text-red-500" /> Lost
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Opportunity Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h2 className="text-base font-bold text-slate-900 mb-4">Create New Opportunity</h2>
            <form onSubmit={handleCreateOpportunity} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Full Ceramic Package - Porsche 911"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Monetary Value ($ USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="1250.00"
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-sky-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Lead Source</label>
                  <input
                    type="text"
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    placeholder="website, referral"
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Associated Contact</label>
                <select
                  value={contactId}
                  onChange={(e) => setContactId(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-sky-500 bg-white"
                >
                  <option value="">-- No Contact Selected --</option>
                  {contacts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName} ({c.email || c.phone || 'No Info'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Stage *</label>
                <select
                  value={selectedStageId}
                  onChange={(e) => setSelectedStageId(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-sky-500 bg-white"
                >
                  {stages.map((s: any) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs bg-sky-600 hover:bg-sky-500 text-white font-semibold rounded-lg shadow-sm"
                >
                  Create Opportunity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mark Lost Modal */}
      {showLostModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h2 className="text-base font-bold text-slate-900 mb-2">Mark Opportunity as Lost</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Lost Reason</label>
                <textarea
                  rows={3}
                  value={lostReason}
                  onChange={(e) => setLostReason(e.target.value)}
                  placeholder="Reason..."
                  className="w-full p-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowLostModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(selectedOppId, 'LOST', lostReason)}
                  className="px-4 py-1.5 text-xs bg-red-600 hover:bg-red-500 text-white font-semibold rounded-lg shadow-sm"
                >
                  Mark Lost
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
