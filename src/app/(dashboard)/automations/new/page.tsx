'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Zap, ArrowLeft, Plus, Trash2, CheckCircle2, SlidersHorizontal } from 'lucide-react';
import { WORKFLOW_TRIGGERS, WORKFLOW_ACTIONS, WORKFLOW_CONDITIONS } from '@/lib/workflows/definitions';

export default function NewWorkflowPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTrigger, setSelectedTrigger] = useState('appointment_created');
  const [steps, setSteps] = useState<Array<{ stepType: 'ACTION' | 'CONDITION' | 'WAIT' | 'BRANCH'; actionType?: string; conditionType?: string; duration?: number }>>([
    { stepType: 'ACTION', actionType: 'send_sms' },
    { stepType: 'WAIT', duration: 86400 },
    { stepType: 'ACTION', actionType: 'send_sms' },
  ]);

  const addStep = (type: 'ACTION' | 'CONDITION' | 'WAIT' | 'BRANCH') => {
    setSteps([...steps, { stepType: type, actionType: type === 'ACTION' ? 'send_sms' : undefined }]);
  };

  const removeStep = (idx: number) => {
    setSteps(steps.filter((_, i) => i !== idx));
  };

  const handleSave = () => {
    if (!name) {
      alert('Please enter a workflow name');
      return;
    }
    alert(`Workflow "${name}" saved successfully!`);
    router.push('/automations');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <Link href="/automations" className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Zap className="w-5 h-5 text-sky-600" /> Create New Workflow
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Build automated sequences supporting TRIGGER → CONDITIONS → ACTION → WAIT → CONDITION → ACTION.
            </p>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded-lg transition-colors shadow-sm"
        >
          <CheckCircle2 className="w-4 h-4" /> Save Workflow
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Basic Info & Trigger Config */}
        <div className="space-y-4 bg-slate-50 border border-slate-200 p-4 rounded-xl">
          <div className="font-bold text-xs text-slate-800 uppercase tracking-wider">1. Basic Info & Trigger</div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Workflow Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Post-Service Review Request"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description..."
              rows={2}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Select Trigger Event</label>
            <select
              value={selectedTrigger}
              onChange={(e) => setSelectedTrigger(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
            >
              {Object.values(WORKFLOW_TRIGGERS).map((t) => (
                <option key={t.key} value={t.key}>
                  {t.name} ({t.category})
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-500 mt-1">
              {WORKFLOW_TRIGGERS[selectedTrigger]?.description}
            </p>
          </div>
        </div>

        {/* Step Sequence Builder */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="font-bold text-xs text-slate-800 uppercase tracking-wider">2. Sequence Steps ({steps.length})</div>
            <div className="flex gap-2">
              <button
                onClick={() => addStep('ACTION')}
                className="px-2.5 py-1 bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 rounded text-xs font-semibold"
              >
                + Action
              </button>
              <button
                onClick={() => addStep('CONDITION')}
                className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 rounded text-xs font-semibold"
              >
                + Condition
              </button>
              <button
                onClick={() => addStep('WAIT')}
                className="px-2.5 py-1 bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 rounded text-xs font-semibold"
              >
                + Wait
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {steps.map((step, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-slate-100 font-mono text-xs font-bold flex items-center justify-center text-slate-700">
                    {idx + 1}
                  </span>

                  <div>
                    <span className="inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase bg-slate-100 text-slate-700 border border-slate-200 mb-1">
                      {step.stepType}
                    </span>

                    {step.stepType === 'ACTION' && (
                      <div className="text-xs font-semibold text-slate-900">
                        Action: Send SMS Text Message
                      </div>
                    )}
                    {step.stepType === 'WAIT' && (
                      <div className="text-xs font-semibold text-slate-900">
                        Wait: 24 Hours Delay
                      </div>
                    )}
                    {step.stepType === 'CONDITION' && (
                      <div className="text-xs font-semibold text-slate-900">
                        Condition: Check Appointment Status == 'COMPLETED'
                      </div>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => removeStep(idx)}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
