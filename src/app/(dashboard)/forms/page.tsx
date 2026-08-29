'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Globe, FileSpreadsheet, Plus, CheckCircle2, XCircle, MessageSquare } from 'lucide-react';

export default function FormsAndSitesPage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const activeTenant = user?.tenants?.[0];

  const [activeTab, setActiveTab] = useState<'forms' | 'connected_sites' | 'chat_widget'>('forms');
  const [sites, setSites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeTenant?.tenantId) return;
    setLoading(true);
    fetch(`/api/admin/tenants`)
      .then((res) => res.json())
      .then((data) => {
        if (data.tenants) {
          const tenant = data.tenants.find((t: any) => t.id === activeTenant.tenantId);
          if (tenant && tenant.sites) {
            setSites(tenant.sites);
          }
        }
      })
      .catch((err) => console.error('Failed to load sites:', err))
      .finally(() => setLoading(false));
  }, [activeTenant?.tenantId]);

  return (
    <div className="space-y-3">
      {/* Top Header & Secondary Tabs */}
      <div className="bg-white border border-slate-200 rounded-lg p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-sky-600" />
            <h1 className="text-base font-bold text-slate-900">Sites & Forms</h1>
          </div>

          <div className="flex items-center gap-1 border-l border-slate-200 pl-4 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('forms')}
              className={`px-3 py-1 rounded transition-colors ${
                activeTab === 'forms' ? 'bg-sky-50 text-sky-700 font-bold border border-sky-200' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Forms
            </button>
            <button
              onClick={() => setActiveTab('connected_sites')}
              className={`px-3 py-1 rounded transition-colors ${
                activeTab === 'connected_sites' ? 'bg-sky-50 text-sky-700 font-bold border border-sky-200' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Connected Sites ({sites.length})
            </button>
            <button
              onClick={() => setActiveTab('chat_widget')}
              className={`px-3 py-1 rounded transition-colors ${
                activeTab === 'chat_widget' ? 'bg-sky-50 text-sky-700 font-bold border border-sky-200' : 'text-slate-400 hover:bg-slate-100'
              }`}
            >
              Chat Widget <span className="text-[9px] font-mono font-bold bg-slate-100 text-slate-500 px-1 rounded">Future</span>
            </button>
          </div>
        </div>

        <button
          onClick={() => alert('Form Builder is managed in Settings')}
          className="flex items-center gap-1 px-3 py-1 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded transition-colors shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" /> Create Form
        </button>
      </div>

      {/* Forms Tab */}
      {activeTab === 'forms' && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Lead Capture Forms</h2>
            <span className="text-xs text-slate-500 font-mono">1 Active Form</span>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
            <div>
              <div className="font-bold text-xs text-slate-900">Standard Website Quote Form</div>
              <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                Key: quote_request_v1 • Target Entity: Contact + Opportunity
              </div>
            </div>
            <span className="text-[10px] font-mono bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded font-bold">
              ACTIVE
            </span>
          </div>
        </div>
      )}

      {/* Connected Sites Tab (Business-Facing View) */}
      {activeTab === 'connected_sites' && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Connected Client Websites</h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Book Moar powers lead capture and bookings for your external business website.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="text-xs text-slate-400 py-4">Loading connected sites...</div>
          ) : sites.length === 0 ? (
            <div className="text-xs text-slate-400 italic py-4">No connected websites configured for this tenant.</div>
          ) : (
            <div className="space-y-3">
              {sites.map((site) => (
                <div key={site.id} className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="font-bold text-xs text-slate-900">{site.name}</div>
                    <div className="text-xs text-slate-600 font-mono flex items-center gap-1">
                      <Globe className="w-3.5 h-3.5 text-purple-500" />
                      <span>{site.domain || 'Main Website'}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold font-mono border ${
                      site.enabled
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : 'bg-slate-100 text-slate-600 border-slate-300'
                    }`}>
                      {site.enabled ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <XCircle className="w-3.5 h-3.5 text-slate-400" />}
                      {site.enabled ? 'Connected & Active' : 'Disconnected'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Chat Widget Tab Placeholder */}
      {activeTab === 'chat_widget' && (
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center space-y-3">
          <MessageSquare className="w-8 h-8 text-sky-600 mx-auto" />
          <h2 className="text-base font-bold text-slate-900">Website Chat Widget</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Embed an interactive SMS chat widget on your business website to capture visitor leads directly into Book Moar Conversations.
          </p>
        </div>
      )}
    </div>
  );
}
