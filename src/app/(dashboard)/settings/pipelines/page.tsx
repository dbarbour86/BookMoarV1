'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Settings, Plus, Trash2, ShieldAlert, Check, KanbanSquare } from 'lucide-react';

export default function PipelineSettingsPage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const activeTenant = user?.tenants?.[0];

  const [pipelines, setPipelines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Pipeline form
  const [pipelineName, setPipelineName] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [stagesInput, setStagesInput] = useState('New Lead, Contacted, Quoted, Booked, Completed');
  const [showAddModal, setShowAddModal] = useState(false);

  const fetchPipelines = async () => {
    if (!activeTenant?.tenantId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/pipelines`);
      const data = await res.json();
      if (data.pipelines) {
        setPipelines(data.pipelines);
      }
    } catch (err) {
      console.error('Failed to fetch pipelines:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPipelines();
  }, [activeTenant?.tenantId]);

  const handleCreatePipeline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTenant?.tenantId || !pipelineName) return;

    try {
      const stages = stagesInput.split(',').map((s) => s.trim()).filter(Boolean);
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/pipelines`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: pipelineName,
          isDefault,
          stages,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setShowAddModal(false);
        setPipelineName('');
        setIsDefault(false);
        fetchPipelines();
      } else {
        alert(data.error || 'Failed to create pipeline');
      }
    } catch (err) {
      console.error('Error creating pipeline:', err);
    }
  };

  const handleDeleteStage = async (stageId: string, stageName: string) => {
    if (!activeTenant?.tenantId) return;
    if (!confirm(`Are you sure you want to delete stage "${stageName}"?`)) return;

    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/pipelines/stages/${stageId}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (data.success) {
        fetchPipelines();
      } else {
        alert(data.error || 'Failed to delete stage');
      }
    } catch (err) {
      console.error('Error deleting stage:', err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <KanbanSquare className="w-5 h-5 text-sky-600" /> Pipeline & Stage Settings
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure multi-pipelines and customizable stage sequences with safe deletion checks.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded-lg transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Create Pipeline
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-500">Loading pipelines...</div>
      ) : (
        <div className="space-y-6">
          {pipelines.map((pipeline) => (
            <div key={pipeline.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-base text-slate-900">{pipeline.name}</span>
                  {pipeline.isDefault && (
                    <span className="text-[10px] font-mono font-bold bg-sky-50 text-sky-700 px-2 py-0.5 rounded border border-sky-200">
                      DEFAULT
                    </span>
                  )}
                  <span className="text-xs text-slate-400 font-mono">({pipeline._count?.opportunities || 0} Total Deals)</span>
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">Stages Sequence</div>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                  {pipeline.stages?.map((stage: any) => (
                    <div key={stage.id} className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2 flex flex-col justify-between">
                      <div>
                        <div className="font-bold text-xs text-slate-900">{stage.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                          Position: {stage.position} • Deals: {stage._count?.opportunities || 0}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-200 flex justify-end">
                        <button
                          onClick={() => handleDeleteStage(stage.id, stage.name)}
                          className="text-slate-400 hover:text-red-600 transition-colors p-1"
                          title="Delete Stage"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Pipeline Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h2 className="text-base font-bold text-slate-900 mb-4">Create Pipeline</h2>
            <form onSubmit={handleCreatePipeline} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Pipeline Name *</label>
                <input
                  type="text"
                  required
                  value={pipelineName}
                  onChange={(e) => setPipelineName(e.target.value)}
                  placeholder="e.g. Roofing Contractors Sales Pipeline"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Stages (comma separated)</label>
                <input
                  type="text"
                  value={stagesInput}
                  onChange={(e) => setStagesInput(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isDefaultCb"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="rounded text-sky-600"
                />
                <label htmlFor="isDefaultCb" className="text-xs font-semibold text-slate-700">Set as Default Pipeline</label>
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
                  Create Pipeline
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
