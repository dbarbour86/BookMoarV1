'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import {
  Users,
  KanbanSquare,
  DollarSign,
  CheckSquare,
  Clock,
  Plus,
  ArrowRight,
  Sparkles,
  MessageSquare,
  Zap,
  TrendingUp,
} from 'lucide-react';

export default function TenantDashboardPage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const activeTenant = user?.tenants?.[0];

  const [stats, setStats] = useState<{
    contactsCount: number;
    opportunitiesCount: number;
    pipelineValue: number;
    tasks: any[];
    activities: any[];
  }>({
    contactsCount: 0,
    opportunitiesCount: 0,
    pipelineValue: 0,
    tasks: [],
    activities: [],
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeTenant?.tenantId) return;

    setLoading(true);
    Promise.all([
      fetch(`/api/tenants/${activeTenant.tenantId}/contacts`),
      fetch(`/api/tenants/${activeTenant.tenantId}/opportunities?status=OPEN`),
      fetch(`/api/tenants/${activeTenant.tenantId}/tasks?status=OPEN`),
      fetch(`/api/tenants/${activeTenant.tenantId}/activities`),
    ])
      .then(async ([contactsRes, oppsRes, tasksRes, activitiesRes]) => {
        const contactsData = await contactsRes.json();
        const oppsData = await oppsRes.json();
        const tasksData = await tasksRes.json();
        const activitiesData = await activitiesRes.json();

        const oppsList = oppsData.opportunities || [];
        const totalValue = oppsList.reduce((acc: number, curr: any) => acc + Number(curr.value), 0);

        setStats({
          contactsCount: contactsData.pagination?.total || contactsData.contacts?.length || 0,
          opportunitiesCount: oppsList.length,
          pipelineValue: totalValue,
          tasks: (tasksData.tasks || []).slice(0, 5),
          activities: (activitiesData.activities || []).slice(0, 6),
        });
      })
      .catch((err) => console.error('Failed to load dashboard metrics:', err))
      .finally(() => setLoading(false));
  }, [activeTenant?.tenantId]);

  return (
    <div className="space-y-5">
      {/* Clean Business Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-sky-950 text-white rounded-xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            {activeTenant?.tenantName || 'Business Workspace'}
          </h1>
        </div>

        {/* Quick Launcher Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/contacts"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-xs rounded-lg transition-colors border border-slate-700"
          >
            <Plus className="w-3.5 h-3.5 text-sky-400" /> New Contact
          </Link>
          <Link
            href="/pipeline"
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded-lg transition-colors shadow-sm"
          >
            <KanbanSquare className="w-4 h-4" /> Open Pipeline
          </Link>
          <Link
            href="/conversations"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-xs rounded-lg transition-colors border border-slate-700"
          >
            <MessageSquare className="w-3.5 h-3.5 text-purple-400" /> Inbox
          </Link>
          <Link
            href="/automations"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-xs rounded-lg transition-colors border border-slate-700"
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" /> Automations
          </Link>
        </div>
      </div>

      {/* 4 High-Visibility Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Contacts */}
        <Link
          href="/contacts"
          className="bg-white border border-slate-200 hover:border-sky-300 rounded-xl p-4 shadow-sm transition-all group hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Contacts</span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2 font-mono">
            {loading ? '...' : stats.contactsCount}
          </div>
          <div className="text-[11px] text-purple-600 font-semibold mt-1.5 flex items-center gap-1">
            Browse Directory <ArrowRight className="w-3 h-3" />
          </div>
        </Link>

        {/* Open Deals */}
        <Link
          href="/pipeline"
          className="bg-white border border-slate-200 hover:border-sky-300 rounded-xl p-4 shadow-sm transition-all group hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Open Deals</span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <KanbanSquare className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2 font-mono">
            {loading ? '...' : stats.opportunitiesCount}
          </div>
          <div className="text-[11px] text-sky-600 font-semibold mt-1.5 flex items-center gap-1">
            View Kanban Board <ArrowRight className="w-3 h-3" />
          </div>
        </Link>

        {/* Total Pipeline Monetary Value */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Pipeline Value</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 font-mono mt-2">
            {loading ? '...' : `$${stats.pipelineValue.toFixed(2)}`}
          </div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-1.5 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Active Revenue Potential
          </div>
        </div>

        {/* Action Items / Tasks Due */}
        <Link
          href="/contacts"
          className="bg-white border border-slate-200 hover:border-sky-300 rounded-xl p-4 shadow-sm transition-all group hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Tasks Due</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <CheckSquare className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2 font-mono">
            {loading ? '...' : stats.tasks.length}
          </div>
          <div className="text-[11px] text-amber-700 font-semibold mt-1.5 flex items-center gap-1">
            View Action Items <ArrowRight className="w-3 h-3" />
          </div>
        </Link>
      </div>

      {/* 2-Column Operational Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Urgent Action Items & Tasks */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-sky-600" />
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Follow-Up Priority Tasks</h2>
            </div>
            <Link href="/contacts" className="text-xs font-bold text-sky-600 hover:underline">
              View All →
            </Link>
          </div>

          <div className="space-y-2">
            {loading ? (
              <div className="text-xs text-slate-400 py-6 text-center">Loading tasks...</div>
            ) : stats.tasks.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400 italic bg-slate-50 rounded-lg border border-dashed border-slate-200">
                🎉 All follow-up tasks completed! No pending action items.
              </div>
            ) : (
              stats.tasks.map((task) => (
                <div
                  key={task.id}
                  className="p-3 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-lg flex items-start justify-between gap-3 transition-colors text-xs"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckSquare className="w-4 h-4 text-sky-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-slate-900">{task.title}</div>
                      {task.contact && (
                        <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                          <span>Contact:</span>
                          <span className="font-medium text-slate-800">{task.contact.firstName} {task.contact.lastName}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <span className="text-[9px] font-mono font-bold bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded uppercase flex-shrink-0">
                    {task.status || 'OPEN'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Live Operational Activity History Stream */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-sky-600" />
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Live CRM Activity Stream</h2>
            </div>
            <span className="text-[10px] font-mono text-slate-400">Real-Time Log</span>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {loading ? (
              <div className="text-xs text-slate-400 py-6 text-center">Loading activity feed...</div>
            ) : stats.activities.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400 italic bg-slate-50 rounded-lg border border-dashed border-slate-200">
                No recorded CRM activities yet. Submit a website quote or add a contact to start logging events.
              </div>
            ) : (
              stats.activities.map((act) => (
                <div key={act.id} className="py-2.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 text-sky-500" />
                      {act.title}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  {act.description && <p className="text-[11px] text-slate-600 pl-4">{act.description}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
