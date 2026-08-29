'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Zap, Plus, Play, Pause, Eye, CheckCircle2, AlertCircle } from 'lucide-react';

export default function AutomationsPage() {
  const [workflows, setWorkflows] = useState([
    {
      id: 'w1',
      name: 'Appointment Confirmation & Reminder Automation',
      description: 'Sends SMS confirmation immediately and a 24h SMS reminder prior to service',
      trigger: 'appointment_created',
      enabled: true,
      executions: 14,
      lastRun: '2026-08-28 14:32',
      stepsCount: 3,
    },
    {
      id: 'w2',
      name: 'Missed Call Instant Text-Back',
      description: 'Sends automated SMS response when a customer call goes to voicemail',
      trigger: 'missed_call',
      enabled: false,
      executions: 0,
      lastRun: 'Never',
      stepsCount: 2,
    },
  ]);

  const toggleWorkflow = (id: string) => {
    setWorkflows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, enabled: !w.enabled } : w))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Zap className="w-5 h-5 text-sky-600" /> Automations & Workflows
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Generic trigger → conditions → actions engine architecture shell.
          </p>
        </div>

        <Link
          href="/automations/new"
          className="flex items-center gap-2 px-3.5 py-2 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded-lg transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> New Workflow
        </Link>
      </div>

      {/* Workflows Table */}
      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[10px] tracking-wider">
            <tr>
              <th className="px-4 py-3">Workflow Name</th>
              <th className="px-4 py-3">Trigger</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Executions</th>
              <th className="px-4 py-3">Last Run</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {workflows.map((wf) => (
              <tr key={wf.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="font-bold text-slate-900">{wf.name}</div>
                  <div className="text-[11px] text-slate-500">{wf.description}</div>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-sky-50 text-sky-700 border border-sky-200 font-semibold">
                    <Zap className="w-3 h-3 text-sky-500" /> {wf.trigger}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleWorkflow(wf.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold transition-colors ${
                      wf.enabled
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {wf.enabled ? (
                      <>
                        <Play className="w-3 h-3 fill-emerald-600 text-emerald-600" /> Active
                      </>
                    ) : (
                      <>
                        <Pause className="w-3 h-3 text-slate-400" /> Disabled
                      </>
                    )}
                  </button>
                </td>
                <td className="px-4 py-3 font-mono text-slate-700 font-semibold">{wf.executions}</td>
                <td className="px-4 py-3 font-mono text-slate-500 text-[10px]">{wf.lastRun}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => alert(`Viewing workflow configuration for ${wf.name}`)}
                    className="inline-flex items-center gap-1 text-sky-600 hover:text-sky-700 font-semibold hover:underline"
                  >
                    <Eye className="w-3.5 h-3.5" /> View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
