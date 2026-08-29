'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Settings, Sparkles, Check, X, Shield, RefreshCw } from 'lucide-react';
import { ALL_FEATURES, FeatureDefinition } from '@/lib/features/registry';

export default function FeaturesSettingsPage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const tenants = user?.tenants || [];
  const activeTenant = tenants[0];

  const [features, setFeatures] = useState<Array<FeatureDefinition & { enabled: boolean; settings: any }>>([]);
  const [loading, setLoading] = useState(true);
  const [updatingKey, setUpdatingKey] = useState<string | null>(null);

  const fetchFeatures = async () => {
    if (!activeTenant?.tenantId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/features`);
      const data = await res.json();
      if (data.features) {
        setFeatures(data.features);
      }
    } catch (err) {
      console.error('Failed to fetch features:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeatures();
  }, [activeTenant?.tenantId]);

  const handleToggle = async (featureKey: string, currentStatus: boolean) => {
    if (!activeTenant?.tenantId) return;
    setUpdatingKey(featureKey);

    const newStatus = !currentStatus;

    // Optimistic UI Update
    setFeatures((prev) =>
      prev.map((f) => (f.key === featureKey ? { ...f, enabled: newStatus } : f))
    );

    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/features`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          featureKey,
          enabled: newStatus,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        // Revert on error
        setFeatures((prev) =>
          prev.map((f) => (f.key === featureKey ? { ...f, enabled: currentStatus } : f))
        );
        alert(data.error || 'Failed to update feature');
      }
    } catch (err) {
      console.error('Error toggling feature:', err);
      // Revert on error
      setFeatures((prev) =>
        prev.map((f) => (f.key === featureKey ? { ...f, enabled: currentStatus } : f))
      );
    } finally {
      setUpdatingKey(null);
    }
  };

  const categories = [
    { key: 'booking', title: 'Booking & Scheduling' },
    { key: 'communication', title: 'Communications & Messaging' },
    { key: 'sales', title: 'Sales & Quotes' },
    { key: 'marketing', title: 'Marketing & Reviews' },
    { key: 'commerce', title: 'Payments & Commerce' },
    { key: 'core', title: 'Core CRM Capabilities' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Settings className="w-5 h-5 text-sky-600" /> Tenant Feature Registry Settings
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure enabled capabilities for tenant{' '}
            <strong className="text-slate-900 font-semibold">{activeTenant?.tenantName || 'Workspace'}</strong>.
            Backend enforces feature availability server-side.
          </p>
        </div>

        <button
          onClick={fetchFeatures}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-500">Loading tenant feature registry...</div>
      ) : (
        <div className="space-y-8">
          {categories.map((cat) => {
            const catFeatures = features.filter((f) => f.category === cat.key);
            if (catFeatures.length === 0) return null;

            return (
              <div key={cat.key} className="space-y-3">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">{cat.title}</div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {catFeatures.map((feat) => {
                    const isUpdating = updatingKey === feat.key;

                    return (
                      <div
                        key={feat.key}
                        className={`border rounded-xl p-4 transition-all bg-white shadow-sm flex items-start justify-between gap-4 ${
                          feat.enabled ? 'border-sky-300 ring-1 ring-sky-100' : 'border-slate-200 opacity-90'
                        }`}
                      >
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-slate-900">{feat.name}</span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 font-semibold">
                              {feat.key}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{feat.description}</p>
                        </div>

                        {/* Toggle Switch Button */}
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleToggle(feat.key, feat.enabled)}
                          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            feat.enabled ? 'bg-sky-600' : 'bg-slate-300'
                          } ${isUpdating ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              feat.enabled ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
