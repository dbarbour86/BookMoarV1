'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Sparkles, CheckCircle2, ShieldCheck, Zap, Users, CreditCard, KanbanSquare, ArrowRight } from 'lucide-react';

export default function DashboardPage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const tenants = user?.tenants || [];
  const activeTenant = tenants[0];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 rounded-xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sky-400 font-semibold text-xs uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" /> Multi-Tenant CRM Engine
            </div>
            <h1 className="text-2xl font-bold text-white">Welcome back, {user?.name || 'User'}!</h1>
            <p className="text-xs text-slate-300 mt-1 max-w-xl">
              Active Tenant Workspace:{' '}
              <strong className="text-sky-300 font-semibold">{activeTenant?.tenantName || 'Demo Business'}</strong> (
              {activeTenant?.role || 'ADMIN'})
            </p>
          </div>

          <Link
            href="/settings/features"
            className="inline-flex items-center gap-2 px-4 py-2 bg-sky-500 hover:bg-sky-400 text-white font-semibold text-xs rounded-lg transition-colors shadow-sm"
          >
            <span>Manage Tenant Features</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm flex items-center gap-3">
          <div className="p-3 bg-sky-50 text-sky-600 rounded-lg">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400">Total Contacts</div>
            <div className="text-xl font-bold text-slate-900">2</div>
            <div className="text-[10px] text-emerald-600 font-medium">Tenant Isolated</div>
          </div>
        </div>

        <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm flex items-center gap-3">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
            <KanbanSquare className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400">Active Opportunities</div>
            <div className="text-xl font-bold text-slate-900">$1,250.00</div>
            <div className="text-[10px] text-slate-500 font-medium">Prisma Decimal</div>
          </div>
        </div>

        <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm flex items-center gap-3">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400">Active Workflows</div>
            <div className="text-xl font-bold text-slate-900">1</div>
            <div className="text-[10px] text-slate-500 font-medium">Trigger → Action Engine</div>
          </div>
        </div>

        <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm flex items-center gap-3">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400">Payments Logged</div>
            <div className="text-xl font-bold text-slate-900">$250.00</div>
            <div className="text-[10px] text-emerald-600 font-medium">Card & Cash Ready</div>
          </div>
        </div>
      </div>

      {/* Architecture Verification Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-slate-200 rounded-xl p-5 bg-white shadow-sm">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm mb-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <span>Phase 1 Architecture Status</span>
          </div>

          <ul className="space-y-2.5 text-xs text-slate-600">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Multi-Tenant PostgreSQL Isolation:</strong> All tenant domain records include <code className="bg-slate-100 px-1 py-0.5 rounded text-sky-700">tenantId</code> with strict server authorization guards.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Centralized Feature Registry:</strong> 14 feature keys managed per tenant. Server API endpoints enforce availability via <code className="bg-slate-100 px-1 py-0.5 rounded text-sky-700">isFeatureEnabled</code>.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Decoupled Event Bus:</strong> Business actions emit normalized events (<code className="bg-slate-100 px-1 py-0.5 rounded text-sky-700">appointment.completed</code>, <code className="bg-slate-100 px-1 py-0.5 rounded text-sky-700">payment.completed</code>) with <code className="bg-slate-100 px-1 py-0.5 rounded text-sky-700">eventId</code> deduplication.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Client Website & Public API:</strong> Public Site Key resolution via <code className="bg-slate-100 px-1 py-0.5 rounded text-sky-700">TenantSite</code> without exposing secret keys or trusting client input.
              </span>
            </li>
          </ul>
        </div>

        <div className="border border-slate-200 rounded-xl p-5 bg-white shadow-sm">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm mb-3">
            <Zap className="w-5 h-5 text-sky-600" />
            <span>Modular Industry Support Example</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="font-semibold text-slate-900 mb-1">Mobile Detailer (e.g. Apex Auto Detail)</div>
              <p className="text-slate-600">
                Uses: online booking, appointment reminders, SMS, review automation, missed-call text back, rebooking, payments.
              </p>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="font-semibold text-slate-900 mb-1">Roofing Contractor (e.g. Summit Roofing)</div>
              <p className="text-slate-600">
                Uses: lead capture, SMS, estimates/quotes, pipeline management, quote follow-up, payments.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
