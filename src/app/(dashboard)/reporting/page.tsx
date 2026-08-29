'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { BarChart3, Users, DollarSign, KanbanSquare, CheckSquare, Globe } from 'lucide-react';

export default function ReportingPage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const activeTenant = user?.tenants?.[0];

  const [metrics, setMetrics] = useState<{
    contactsCount: number;
    oppsCount: number;
    oppsValue: number;
    tasksCount: number;
    sourcesMap: Record<string, number>;
  }>({
    contactsCount: 0,
    oppsCount: 0,
    oppsValue: 0,
    tasksCount: 0,
    sourcesMap: {},
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeTenant?.tenantId) return;
    setLoading(true);

    Promise.all([
      fetch(`/api/tenants/${activeTenant.tenantId}/contacts`),
      fetch(`/api/tenants/${activeTenant.tenantId}/opportunities`),
      fetch(`/api/tenants/${activeTenant.tenantId}/tasks`),
    ])
      .then(async ([contactsRes, oppsRes, tasksRes]) => {
        const contactsData = await contactsRes.json();
        const oppsData = await oppsRes.json();
        const tasksData = await tasksRes.json();

        const contactsList = contactsData.contacts || [];
        const oppsList = oppsData.opportunities || [];
        const tasksList = tasksData.tasks || [];

        const totalOppValue = oppsList.reduce((acc: number, curr: any) => acc + Number(curr.value), 0);

        const sources: Record<string, number> = {};
        contactsList.forEach((c: any) => {
          const src = c.source || 'manual';
          sources[src] = (sources[src] || 0) + 1;
        });

        setMetrics({
          contactsCount: contactsData.pagination?.total || contactsList.length,
          oppsCount: oppsList.length,
          oppsValue: totalOppValue,
          tasksCount: tasksList.length,
          sourcesMap: sources,
        });
      })
      .catch((err) => console.error('Failed to load reporting metrics:', err))
      .finally(() => setLoading(false));
  }, [activeTenant?.tenantId]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-sky-600" />
          <h1 className="text-base font-bold text-slate-900">Operational Reporting Insights</h1>
        </div>
        <span className="text-xs text-slate-500 font-mono">Real Persisted Database Metrics</span>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Contacts</div>
          <div className="text-xl font-bold text-slate-900 mt-1 flex items-center justify-between">
            <span>{loading ? '...' : metrics.contactsCount}</span>
            <Users className="w-4 h-4 text-purple-500" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Deals</div>
          <div className="text-xl font-bold text-slate-900 mt-1 flex items-center justify-between">
            <span>{loading ? '...' : metrics.oppsCount}</span>
            <KanbanSquare className="w-4 h-4 text-sky-500" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Pipeline Value</div>
          <div className="text-xl font-bold text-emerald-700 font-mono mt-1 flex items-center justify-between">
            <span>{loading ? '...' : `$${metrics.oppsValue.toFixed(2)}`}</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Tasks Tracked</div>
          <div className="text-xl font-bold text-slate-900 mt-1 flex items-center justify-between">
            <span>{loading ? '...' : metrics.tasksCount}</span>
            <CheckSquare className="w-4 h-4 text-sky-600" />
          </div>
        </div>
      </div>

      {/* Lead Source Breakdown Table */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm space-y-3">
        <div className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
          <Globe className="w-4 h-4 text-purple-500" /> Lead Source Attribution Breakdown
        </div>

        {loading ? (
          <div className="text-xs text-slate-400 py-4">Loading lead sources...</div>
        ) : Object.keys(metrics.sourcesMap).length === 0 ? (
          <div className="text-xs text-slate-400 italic py-4">No contact sources recorded.</div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[10px]">
              <tr>
                <th className="px-3 py-2">Lead Source Name</th>
                <th className="px-3 py-2">Contact Count</th>
                <th className="px-3 py-2 text-right">Percentage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {Object.entries(metrics.sourcesMap).map(([src, count]) => {
                const pct = metrics.contactsCount > 0 ? ((count / metrics.contactsCount) * 100).toFixed(1) : '0.0';
                return (
                  <tr key={src}>
                    <td className="px-3 py-2 font-bold text-slate-800">{src}</td>
                    <td className="px-3 py-2 text-slate-700">{count}</td>
                    <td className="px-3 py-2 text-right font-bold text-sky-600">{pct}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
