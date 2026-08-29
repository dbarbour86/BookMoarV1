'use client';

import { KanbanSquare, Plus, DollarSign, User, Calendar } from 'lucide-react';

export default function PipelinePage() {
  const stages = [
    { id: 's1', name: 'New Lead', position: 1 },
    { id: 's2', name: 'Booking Scheduled', position: 2 },
    { id: 's3', name: 'Service In Progress', position: 3 },
    { id: 's4', name: 'Completed & Paid', position: 4 },
  ];

  const opportunities = [
    {
      id: 'o1',
      stageId: 's2',
      title: 'Full Ceramic Package - Tesla Model Y',
      contactName: 'Sarah Jenkins',
      value: 1250.00,
      currency: 'USD',
      source: 'website_quote_form',
    },
    {
      id: 'o2',
      stageId: 's1',
      title: 'Exterior Polish & Interior Detail',
      contactName: 'Michael Ross',
      value: 350.00,
      currency: 'USD',
      source: 'missed_call',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <KanbanSquare className="w-5 h-5 text-sky-600" /> Pipeline & Opportunities
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Kanban pipeline board backed by PostgreSQL Decimal numeric values.
          </p>
        </div>

        <button className="flex items-center gap-2 px-3.5 py-2 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded-lg transition-colors shadow-sm">
          <Plus className="w-4 h-4" /> New Opportunity
        </button>
      </div>

      {/* Kanban Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stages.map((stage) => {
          const stageOpps = opportunities.filter((o) => o.stageId === stage.id);
          const stageTotal = stageOpps.reduce((acc, curr) => acc + curr.value, 0);

          return (
            <div key={stage.id} className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col min-h-[500px]">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2.5 mb-3">
                <div className="font-bold text-xs text-slate-800 uppercase tracking-wider">{stage.name}</div>
                <span className="text-[10px] font-mono font-bold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
                  {stageOpps.length}
                </span>
              </div>

              <div className="text-[10px] text-slate-500 font-mono font-semibold mb-3">
                Total: ${stageTotal.toFixed(2)} USD
              </div>

              <div className="space-y-3 flex-1">
                {stageOpps.map((opp) => (
                  <div
                    key={opp.id}
                    className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm hover:border-sky-300 transition-all cursor-pointer space-y-2"
                  >
                    <div className="font-semibold text-xs text-slate-900 line-clamp-2">{opp.title}</div>

                    <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                      <div className="flex items-center gap-1 text-slate-600">
                        <User className="w-3 h-3 text-slate-400" />
                        <span className="text-[11px] font-medium">{opp.contactName}</span>
                      </div>

                      <div className="font-bold text-emerald-700 font-mono">
                        ${opp.value.toFixed(2)}
                      </div>
                    </div>

                    <div className="text-[10px] text-purple-700 font-mono bg-purple-50 px-1.5 py-0.5 rounded w-fit border border-purple-200">
                      Source: {opp.source}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
