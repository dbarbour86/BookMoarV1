'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldAlert,
  Building2,
  Users,
  DollarSign,
  Globe,
  Settings,
  ExternalLink,
  KanbanSquare,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Sliders,
} from 'lucide-react';

export default function MasterAdminDashboardPage() {
  const { data: session, update } = useSession();
  const user = session?.user as any;
  const router = useRouter();

  const [tenants, setTenants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTenants = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/tenants');
      const data = await res.json();
      if (data.tenants) {
        setTenants(data.tenants);
      }
    } catch (err) {
      console.error('Failed to fetch platform tenants:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  const handleUpdateStatus = async (tenantId: string, status: string) => {
    try {
      const res = await fetch(`/api/admin/tenants/${tenantId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();
      if (data.success) {
        fetchTenants();
      } else {
        alert(data.error || 'Failed to update tenant status');
      }
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const handleOpenCrmWorkspace = async (tenant: any) => {
    // Switch active tenant in session
    if (session?.user) {
      const updatedTenants = (session.user as any).tenants || [];
      const tenantIndex = updatedTenants.findIndex((t: any) => t.tenantId === tenant.id);

      if (tenantIndex > 0) {
        const selected = updatedTenants.splice(tenantIndex, 1)[0];
        updatedTenants.unshift(selected);
      } else if (tenantIndex === -1) {
        updatedTenants.unshift({
          tenantId: tenant.id,
          tenantName: tenant.name,
          tenantSlug: tenant.slug,
          tenantStatus: tenant.status,
          role: 'ADMIN',
        });
      }

      await update({
        ...session,
        user: {
          ...session.user,
          tenants: updatedTenants,
        },
      });
    }

    router.push('/dashboard');
  };

  if (user?.globalRole !== 'MASTER_ADMIN') {
    return (
      <div className="p-8 text-center space-y-3">
        <ShieldAlert className="w-8 h-8 text-red-500 mx-auto" />
        <h1 className="text-base font-bold text-slate-900">Platform Admin Access Required</h1>
        <p className="text-xs text-slate-500">You must be logged in as a Master Admin to access this area.</p>
      </div>
    );
  }

  const totalTenants = tenants.length;
  const activeTenantsCount = tenants.filter((t) => t.status === 'ACTIVE').length;
  const totalContactsCount = tenants.reduce((acc, t) => acc + t.contactsCount, 0);
  const totalPipelineValue = tenants.reduce((acc, t) => acc + t.opportunitiesValue, 0);

  return (
    <div className="space-y-6">
      {/* Platform Admin Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-sky-600" /> Book Moar Platform Administration
            </h1>
            <span className="text-[10px] font-mono font-bold bg-sky-100 text-sky-800 px-2 py-0.5 rounded uppercase">
              MASTER ADMIN
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Client Directory, Tenant Access Management & Platform Metric Overview.
          </p>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Client Tenants</div>
          <div className="text-xl font-bold text-slate-900 mt-1 flex items-center justify-between">
            <span>{totalTenants}</span>
            <Building2 className="w-5 h-5 text-slate-400" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Active Businesses</div>
          <div className="text-xl font-bold text-emerald-700 mt-1 flex items-center justify-between">
            <span>{activeTenantsCount}</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Platform Contacts</div>
          <div className="text-xl font-bold text-slate-900 mt-1 flex items-center justify-between">
            <span>{totalContactsCount}</span>
            <Users className="w-5 h-5 text-purple-500" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Pipeline Value</div>
          <div className="text-xl font-bold text-emerald-700 font-mono mt-1 flex items-center justify-between">
            <span>${totalPipelineValue.toFixed(2)}</span>
            <DollarSign className="w-5 h-5 text-emerald-600" />
          </div>
        </div>
      </div>

      {/* Tenant Directory Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm space-y-0">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Client Directory & Status Control</h2>
          <span className="text-xs text-slate-500">{tenants.length} Businesses Registered</span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500">Loading tenant directory...</div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3">Business Name & Slug</th>
                <th className="px-4 py-3">Tenant Status</th>
                <th className="px-4 py-3">Website & Domain</th>
                <th className="px-4 py-3">Enabled Features</th>
                <th className="px-4 py-3">Contacts</th>
                <th className="px-4 py-3">Open Deals / Value</th>
                <th className="px-4 py-3">Last Activity</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {tenants.map((t) => (
                <tr key={t.id} className={`hover:bg-slate-50 transition-colors ${t.status !== 'ACTIVE' ? 'bg-amber-50/30' : ''}`}>
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900">{t.name}</div>
                    <div className="text-[10px] font-mono text-slate-400">{t.slug}</div>
                  </td>

                  <td className="px-4 py-3">
                    <select
                      value={t.status}
                      onChange={(e) => handleUpdateStatus(t.id, e.target.value)}
                      className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded border cursor-pointer focus:ring-1 focus:ring-sky-500 ${
                        t.status === 'ACTIVE'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : t.status === 'SUSPENDED'
                          ? 'bg-amber-50 text-amber-800 border-amber-300'
                          : 'bg-red-50 text-red-800 border-red-300'
                      }`}
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="SUSPENDED">SUSPENDED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>

                  <td className="px-4 py-3 text-slate-600">
                    {t.sites && t.sites.length > 0 ? (
                      <div className="flex items-center gap-1 text-[11px]">
                        <Globe className="w-3.5 h-3.5 text-purple-500" />
                        <span className="font-mono">{t.sites[0].domain || t.sites[0].name}</span>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic text-[10px]">No site linked</span>
                    )}
                  </td>

                  <td className="px-4 py-3">
                    <span className="font-mono font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 text-[10px]">
                      {t.enabledFeaturesCount} Active
                    </span>
                  </td>

                  <td className="px-4 py-3 font-mono font-bold text-slate-800">
                    {t.contactsCount}
                  </td>

                  <td className="px-4 py-3">
                    <div className="font-mono font-bold text-emerald-700">${t.opportunitiesValue.toFixed(2)}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{t.opportunitiesCount} Deals</div>
                  </td>

                  <td className="px-4 py-3 text-[10px] font-mono text-slate-500">
                    {new Date(t.lastActivityAt).toLocaleDateString()}
                  </td>

                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => handleOpenCrmWorkspace(t)}
                      className="px-2.5 py-1 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-[11px] rounded transition-colors shadow-sm inline-flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" /> Open CRM
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
