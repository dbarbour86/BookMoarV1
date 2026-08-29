'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { SlidersHorizontal, Plus, Check, Shield } from 'lucide-react';

export default function CustomFieldsSettingsPage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const activeTenant = user?.tenants?.[0];

  const [definitions, setDefinitions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [entityType, setEntityType] = useState<'CONTACT' | 'OPPORTUNITY'>('CONTACT');
  const [key, setKey] = useState('');
  const [label, setLabel] = useState('');
  const [fieldType, setFieldType] = useState('TEXT');
  const [required, setRequired] = useState(false);

  const fetchDefinitions = async () => {
    if (!activeTenant?.tenantId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/custom-fields`);
      const data = await res.json();
      if (data.definitions) {
        setDefinitions(data.definitions);
      }
    } catch (err) {
      console.error('Failed to fetch custom fields:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDefinitions();
  }, [activeTenant?.tenantId]);

  const handleCreateDefinition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTenant?.tenantId || !key || !label) return;

    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/custom-fields`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entityType,
          key,
          label,
          fieldType,
          required,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setShowAddModal(false);
        setKey('');
        setLabel('');
        setFieldType('TEXT');
        setRequired(false);
        fetchDefinitions();
      } else {
        alert(data.error || 'Failed to save custom field');
      }
    } catch (err) {
      console.error('Error saving custom field:', err);
    }
  };

  const contactDefs = definitions.filter((d) => d.entityType === 'CONTACT');
  const oppDefs = definitions.filter((d) => d.entityType === 'OPPORTUNITY');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-sky-600" /> Custom Fields Settings
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure tenant-specific custom data fields for Contacts and Opportunities.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded-lg transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Custom Field
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-500">Loading custom fields...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Contact Custom Fields */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="font-bold text-xs text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">
              Contact Custom Fields ({contactDefs.length})
            </div>

            <div className="space-y-2">
              {contactDefs.length === 0 ? (
                <div className="text-xs text-slate-400 italic py-4">No custom fields defined for Contacts yet.</div>
              ) : (
                contactDefs.map((def) => (
                  <div key={def.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                    <div>
                      <div className="font-bold text-xs text-slate-900">{def.label}</div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        Key: {def.key} • Type: {def.fieldType} {def.required ? '• Required' : ''}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono bg-sky-50 text-sky-700 px-2 py-0.5 rounded font-semibold border border-sky-200">
                      CONTACT
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Opportunity Custom Fields */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="font-bold text-xs text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">
              Opportunity Custom Fields ({oppDefs.length})
            </div>

            <div className="space-y-2">
              {oppDefs.length === 0 ? (
                <div className="text-xs text-slate-400 italic py-4">No custom fields defined for Opportunities yet.</div>
              ) : (
                oppDefs.map((def) => (
                  <div key={def.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                    <div>
                      <div className="font-bold text-xs text-slate-900">{def.label}</div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        Key: {def.key} • Type: {def.fieldType} {def.required ? '• Required' : ''}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono bg-purple-50 text-purple-700 px-2 py-0.5 rounded font-semibold border border-purple-200">
                      OPPORTUNITY
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Custom Field Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h2 className="text-base font-bold text-slate-900 mb-4">Add Custom Field Definition</h2>
            <form onSubmit={handleCreateDefinition} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Entity *</label>
                <select
                  value={entityType}
                  onChange={(e) => setEntityType(e.target.value as any)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-sky-500 bg-white"
                >
                  <option value="CONTACT">Contact</option>
                  <option value="OPPORTUNITY">Opportunity</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Field Label *</label>
                <input
                  type="text"
                  required
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="e.g. Roof Type, Preferred Detail Time"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Field Key *</label>
                <input
                  type="text"
                  required
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="e.g. roof_type, preferred_detail_time"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-sky-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Field Type *</label>
                <select
                  value={fieldType}
                  onChange={(e) => setFieldType(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-sky-500 bg-white font-mono"
                >
                  <option value="TEXT">Text</option>
                  <option value="TEXTAREA">Textarea</option>
                  <option value="NUMBER">Number</option>
                  <option value="BOOLEAN">Boolean</option>
                  <option value="DATE">Date</option>
                  <option value="SELECT">Select</option>
                  <option value="MULTISELECT">Multiselect</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="reqCb"
                  checked={required}
                  onChange={(e) => setRequired(e.target.checked)}
                  className="rounded text-sky-600"
                />
                <label htmlFor="reqCb" className="text-xs font-semibold text-slate-700">Required Field</label>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs bg-sky-600 hover:bg-sky-500 text-white font-semibold rounded-lg shadow-sm"
                >
                  Save Custom Field
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
