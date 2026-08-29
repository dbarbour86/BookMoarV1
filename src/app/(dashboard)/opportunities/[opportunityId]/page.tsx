'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import {
  KanbanSquare,
  DollarSign,
  User,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  CheckSquare,
  Plus,
  SlidersHorizontal,
  Globe,
  FileText,
} from 'lucide-react';

export default function OpportunityDetailPage({ params }: { params: { opportunityId: string } }) {
  const { opportunityId } = params;
  const { data: session } = useSession();
  const user = session?.user as any;
  const activeTenant = user?.tenants?.[0];

  const [opp, setOpp] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Custom fields
  const [customDefs, setCustomDefs] = useState<any[]>([]);
  const [customValuesMap, setCustomValuesMap] = useState<Record<string, any>>({});

  // Tasks
  const [taskTitle, setTaskTitle] = useState('');
  const [showTaskModal, setShowTaskModal] = useState(false);

  const fetchOpportunity = async () => {
    if (!activeTenant?.tenantId || !opportunityId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/opportunities/${opportunityId}`);
      const data = await res.json();
      if (data.opportunity) {
        setOpp(data.opportunity);

        const map: Record<string, any> = {};
        if (data.opportunity.customValues) {
          data.opportunity.customValues.forEach((cv: any) => {
            map[cv.definitionId] = cv.value;
          });
        }
        setCustomValuesMap(map);
      }
    } catch (err) {
      console.error('Failed to fetch opportunity detail:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomDefs = async () => {
    if (!activeTenant?.tenantId) return;
    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/custom-fields?entityType=OPPORTUNITY`);
      const data = await res.json();
      if (data.definitions) setCustomDefs(data.definitions);
    } catch (err) {
      console.error('Failed to fetch custom defs:', err);
    }
  };

  useEffect(() => {
    fetchOpportunity();
    fetchCustomDefs();
  }, [activeTenant?.tenantId, opportunityId]);

  const handleSaveCustomValue = async (definitionId: string, value: any) => {
    if (!activeTenant?.tenantId) return;
    try {
      await fetch(`/api/tenants/${activeTenant.tenantId}/custom-fields`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save_value',
          definitionId,
          entityType: 'OPPORTUNITY',
          entityId: opportunityId,
          value,
        }),
      });
      setCustomValuesMap((prev) => ({ ...prev, [definitionId]: value }));
    } catch (err) {
      console.error('Failed to save custom field value:', err);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTenant?.tenantId || !taskTitle) return;

    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: taskTitle,
          opportunityId,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setTaskTitle('');
        setShowTaskModal(false);
        fetchOpportunity();
      }
    } catch (err) {
      console.error('Failed to create task:', err);
    }
  };

  const handleToggleTaskStatus = async (taskId: string, currentStatus: string) => {
    if (!activeTenant?.tenantId) return;
    const newStatus = currentStatus === 'COMPLETED' ? 'OPEN' : 'COMPLETED';

    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();
      if (data.success) fetchOpportunity();
    } catch (err) {
      console.error('Failed to update task:', err);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-xs text-slate-500">Loading opportunity detail...</div>;
  }

  if (!opp) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-xs text-red-500">Opportunity not found or unauthorized.</p>
        <Link href="/pipeline" className="text-sky-600 underline text-xs font-semibold">Back to Pipeline</Link>
      </div>
    );
  }

  const stages = opp.pipeline?.stages || [];
  const currentStageIndex = stages.findIndex((s: any) => s.id === opp.stageId);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <Link href="/pipeline" className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">{opp.title}</h1>
              <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded uppercase border ${
                opp.status === 'WON'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                  : opp.status === 'LOST'
                  ? 'bg-red-50 text-red-700 border-red-300'
                  : 'bg-sky-50 text-sky-700 border-sky-300'
              }`}>
                {opp.status}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Pipeline: {opp.pipeline?.name}</p>
          </div>
        </div>

        <div className="text-right">
          <div className="font-mono font-bold text-emerald-700 text-xl">${Number(opp.value).toFixed(2)} USD</div>
          <div className="text-[10px] text-slate-400 font-mono">Prisma Decimal NUMERIC(12,2)</div>
        </div>
      </div>

      {/* Stage Progress Bar */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Pipeline Stage Progression</div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {stages.map((stage: any, idx: number) => {
            const isCurrent = stage.id === opp.stageId;
            const isPassed = idx < currentStageIndex;

            return (
              <div
                key={stage.id}
                className={`p-2.5 rounded-lg text-center font-semibold text-xs border transition-all ${
                  isCurrent
                    ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                    : isPassed
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-white text-slate-400 border-slate-200'
                }`}
              >
                {stage.name}
              </div>
            );
          })}
        </div>
      </div>

      {/* Lost Reason Alert Banner */}
      {opp.status === 'LOST' && opp.lostReason && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-xs text-red-800 space-y-1">
          <div className="font-bold flex items-center gap-1 text-red-900">
            <XCircle className="w-4 h-4 text-red-600" /> Lost Reason Details:
          </div>
          <p>{opp.lostReason}</p>
        </div>
      )}

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Associated Contact Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="font-bold text-xs text-slate-800 uppercase tracking-wider">Associated Contact</div>
            {opp.contact ? (
              <div className="space-y-1 text-xs">
                <Link href={`/contacts/${opp.contact.id}`} className="font-bold text-slate-900 hover:text-sky-600 hover:underline">
                  {opp.contact.firstName} {opp.contact.lastName}
                </Link>
                {opp.contact.email && <div className="text-slate-600">{opp.contact.email}</div>}
                {opp.contact.phone && <div className="text-slate-500">{opp.contact.phone}</div>}
                <div className="pt-2">
                  <span className="text-[10px] font-mono bg-purple-50 text-purple-700 px-2 py-0.5 rounded border border-purple-200 font-semibold">
                    Source: {opp.source || opp.contact.source || 'manual'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-400 italic">No contact assigned to this opportunity.</div>
            )}
          </div>

          {/* Custom Fields Card */}
          {customDefs.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-sky-600" /> Custom Fields
              </div>

              <div className="space-y-3 text-xs">
                {customDefs.map((def) => {
                  const val = customValuesMap[def.id] || '';
                  return (
                    <div key={def.id}>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">{def.label}</label>
                      <input
                        type="text"
                        defaultValue={typeof val === 'string' ? val : JSON.stringify(val)}
                        onBlur={(e) => handleSaveCustomValue(def.id, e.target.value)}
                        placeholder={`Enter ${def.label.toLowerCase()}...`}
                        className="w-full px-2.5 py-1 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-sky-500"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tasks Widget */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <CheckSquare className="w-4 h-4 text-sky-600" /> Tasks ({opp.tasks?.length || 0})
              </div>
              <button
                onClick={() => setShowTaskModal(true)}
                className="text-sky-600 hover:text-sky-700 text-xs font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Task
              </button>
            </div>

            <div className="space-y-2">
              {opp.tasks?.map((task: any) => (
                <div key={task.id} className="flex items-start gap-2 text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg">
                  <input
                    type="checkbox"
                    checked={task.status === 'COMPLETED'}
                    onChange={() => handleToggleTaskStatus(task.id, task.status)}
                    className="mt-0.5 rounded text-sky-600"
                  />
                  <div className={task.status === 'COMPLETED' ? 'line-through text-slate-400' : 'text-slate-800 font-medium'}>
                    {task.title}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Activity Timeline */}
        <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-sky-600" /> Opportunity History & Activities ({opp.activities?.length || 0})
          </div>

          <div className="divide-y divide-slate-100">
            {opp.activities?.map((act: any) => (
              <div key={act.id} className="py-2.5 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900">{act.title}</span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {new Date(act.createdAt).toLocaleString()}
                  </span>
                </div>
                {act.description && <p className="text-xs text-slate-600">{act.description}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h2 className="text-base font-bold text-slate-900 mb-4">Add Task for Opportunity</h2>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Task Title *</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Send updated quote PDF to client"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs bg-sky-600 hover:bg-sky-500 text-white font-semibold rounded-lg shadow-sm"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
