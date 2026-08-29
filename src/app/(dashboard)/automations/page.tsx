'use client';

import { useState } from 'react';
import { Zap, Plus, Play, Sparkles, ArrowRight, BookOpen, Layers, CheckCircle2 } from 'lucide-react';

export default function AutomationsPage() {
  const [activeTab, setActiveTab] = useState<'workflows' | 'recipes'>('recipes');

  const recipes = [
    {
      id: 'r-1',
      title: 'Start from scratch',
      description: 'Start from scratch with a fresh, clean slate for your automation and add your own triggers and actions.',
      cta: 'Continue →',
      primary: true,
    },
    {
      id: 'r-2',
      title: 'Recipe - Appointment Confirmation + Reminder',
      description: 'Automatically send immediate confirmation and scheduled appointment follow-up reminders to customers.',
      cta: 'Select →',
      primary: false,
    },
    {
      id: 'r-3',
      title: 'Recipe - Auto Missed Call Text-Back',
      description: 'If you miss a call from a lead, reply to them automatically via SMS and notify team members.',
      cta: 'Select →',
      primary: false,
    },
    {
      id: 'r-4',
      title: 'Recipe - Appointment Booking Intent',
      description: 'Detect intent on customer message reply to send booking link or create manual follow-up task.',
      cta: 'Select →',
      primary: false,
    },
    {
      id: 'r-5',
      title: 'Recipe - Review Request Automation',
      description: 'Send automated review request after appointment is marked completed in CRM.',
      cta: 'Select →',
      primary: false,
    },
    {
      id: 'r-6',
      title: 'Recipe - Quote Follow-Up Sequence',
      description: 'Drip follow-up messages over 7 days after sending an estimate or quote.',
      cta: 'Select →',
      primary: false,
    },
  ];

  return (
    <div className="space-y-4">
      {/* Top Header & Tabs */}
      <div className="bg-white border border-slate-200 rounded-lg p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-sky-600" />
            <h1 className="text-base font-bold text-slate-900">Automation Workspace</h1>
          </div>

          <div className="flex items-center gap-1 border-l border-slate-200 pl-4 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('workflows')}
              className={`px-3 py-1 rounded transition-colors ${
                activeTab === 'workflows' ? 'bg-sky-50 text-sky-700 font-bold border border-sky-200' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Workflows (0)
            </button>
            <button
              onClick={() => setActiveTab('recipes')}
              className={`px-3 py-1 rounded transition-colors ${
                activeTab === 'recipes' ? 'bg-sky-50 text-sky-700 font-bold border border-sky-200' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Templates / Recipes
            </button>
          </div>
        </div>

        <button
          onClick={() => setActiveTab('recipes')}
          className="flex items-center gap-1 px-3 py-1 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded transition-colors shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" /> Create Workflow
        </button>
      </div>

      {/* Templates / Recipes Grid */}
      {activeTab === 'recipes' && (
        <div className="space-y-3">
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <h2 className="text-lg font-bold text-slate-900 mb-1">Pick a template or start from scratch.</h2>
            <p className="text-xs text-slate-500">
              Select an industry automation recipe below to launch a workflow sequence for your business.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {recipes.map((r) => (
              <div
                key={r.id}
                className={`bg-white border rounded-xl p-5 flex flex-col justify-between shadow-sm transition-all hover:border-sky-300 ${
                  r.primary ? 'border-sky-300 ring-1 ring-sky-100' : 'border-slate-200'
                }`}
              >
                <div className="space-y-2">
                  <div className="font-bold text-sm text-slate-900">{r.title}</div>
                  <p className="text-xs text-slate-600 leading-relaxed">{r.description}</p>
                </div>

                <div className="pt-4 flex justify-end">
                  <span className="text-xs font-bold text-sky-600 hover:text-sky-700 cursor-pointer flex items-center gap-1">
                    {r.cta}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Workflows Tab */}
      {activeTab === 'workflows' && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm p-8 text-center space-y-3">
          <Layers className="w-8 h-8 text-sky-600 mx-auto" />
          <h2 className="text-base font-bold text-slate-900">No Workflows Configured Yet</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Get started by selecting a pre-built automation recipe from the Templates tab.
          </p>
          <button
            onClick={() => setActiveTab('recipes')}
            className="px-4 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded shadow-sm inline-flex items-center gap-1"
          >
            Browse Recipes →
          </button>
        </div>
      )}
    </div>
  );
}
