'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  Mail,
  Phone,
  Tag,
  Globe,
  Archive,
  RotateCcw,
  KanbanSquare,
  Calendar,
  CreditCard,
  CheckSquare,
  Plus,
  Clock,
  Send,
  ArrowLeft,
  FileText,
  SlidersHorizontal,
} from 'lucide-react';

export default function ContactDetailPage({ params }: { params: { contactId: string } }) {
  const { contactId } = params;
  const { data: session } = useSession();
  const user = session?.user as any;
  const activeTenant = user?.tenants?.[0];
  const router = useRouter();

  const [contact, setContact] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // New Note / Activity form
  const [noteTitle, setNoteTitle] = useState('');
  const [noteText, setNoteText] = useState('');

  // New Task form
  const [taskTitle, setTaskTitle] = useState('');
  const [showTaskModal, setShowTaskModal] = useState(false);

  // Custom Fields
  const [customDefs, setCustomDefs] = useState<any[]>([]);
  const [customValuesMap, setCustomValuesMap] = useState<Record<string, any>>({});

  const fetchContactDetails = async () => {
    if (!activeTenant?.tenantId || !contactId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/contacts/${contactId}`);
      const data = await res.json();
      if (data.contact) {
        setContact(data.contact);

        // Map custom values
        const map: Record<string, any> = {};
        if (data.contact.customValues) {
          data.contact.customValues.forEach((cv: any) => {
            map[cv.definitionId] = cv.value;
          });
        }
        setCustomValuesMap(map);
      }
    } catch (err) {
      console.error('Failed to fetch contact detail:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomDefs = async () => {
    if (!activeTenant?.tenantId) return;
    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/custom-fields?entityType=CONTACT`);
      const data = await res.json();
      if (data.definitions) {
        setCustomDefs(data.definitions);
      }
    } catch (err) {
      console.error('Failed to fetch custom defs:', err);
    }
  };

  useEffect(() => {
    fetchContactDetails();
    fetchCustomDefs();
  }, [activeTenant?.tenantId, contactId]);

  const handleArchiveToggle = async () => {
    if (!activeTenant?.tenantId || !contact) return;
    const action = contact.archivedAt ? 'restore' : 'archive';

    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/contacts/${contactId}/archive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });

      const data = await res.json();
      if (data.success) {
        fetchContactDetails();
      }
    } catch (err) {
      console.error('Error toggling archive:', err);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTenant?.tenantId || !noteTitle) return;

    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/activities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'note_added',
          title: noteTitle,
          description: noteText,
          contactId,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setNoteTitle('');
        setNoteText('');
        fetchContactDetails();
      }
    } catch (err) {
      console.error('Failed to add note:', err);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTenant?.tenantId || !taskTitle) return;

    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: taskTitle,
          contactId,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setTaskTitle('');
        setShowTaskModal(false);
        fetchContactDetails();
      }
    } catch (err) {
      console.error('Failed to create task:', err);
    }
  };

  const handleToggleTaskStatus = async (taskId: string, currentStatus: string) => {
    if (!activeTenant?.tenantId) return;
    const newStatus = currentStatus === 'COMPLETED' ? 'OPEN' : 'COMPLETED';

    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();
      if (data.success) {
        fetchContactDetails();
      }
    } catch (err) {
      console.error('Failed to update task status:', err);
    }
  };

  const handleSaveCustomValue = async (definitionId: string, value: any) => {
    if (!activeTenant?.tenantId) return;
    try {
      await fetch(`/api/tenants/${activeTenant.tenantId}/custom-fields`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save_value',
          definitionId,
          entityType: 'CONTACT',
          entityId: contactId,
          value,
        }),
      });
      setCustomValuesMap((prev) => ({ ...prev, [definitionId]: value }));
    } catch (err) {
      console.error('Failed to save custom field value:', err);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-xs text-slate-500">Loading contact details...</div>;
  }

  if (!contact) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-xs text-red-500">Contact not found or unauthorized.</p>
        <Link href="/contacts" className="text-sky-600 underline text-xs font-semibold">Back to Contacts</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <Link href="/contacts" className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">
                {contact.firstName} {contact.lastName}
              </h1>
              {contact.archivedAt && (
                <span className="text-[10px] font-mono font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded uppercase">
                  Archived
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Contact Profile & Complete CRM History</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleArchiveToggle}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border ${
              contact.archivedAt
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                : 'bg-amber-50 text-amber-700 border-amber-300'
            }`}
          >
            {contact.archivedAt ? <RotateCcw className="w-3.5 h-3.5" /> : <Archive className="w-3.5 h-3.5" />}
            <span>{contact.archivedAt ? 'Restore Contact' : 'Archive Contact'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Information Card */}
        <div className="space-y-6">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
            <div className="font-bold text-xs text-slate-800 uppercase tracking-wider">Contact Information</div>

            <div className="space-y-2 text-xs">
              {contact.email && (
                <div className="flex items-center gap-2 text-slate-700">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span>{contact.email}</span>
                </div>
              )}
              {contact.phone && (
                <div className="flex items-center gap-2 text-slate-700">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <span>{contact.phone}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-slate-700">
                <Globe className="w-4 h-4 text-purple-500" />
                <span className="font-mono text-purple-700 font-semibold bg-purple-50 px-2 py-0.5 rounded border border-purple-200 text-[10px]">
                  Source: {contact.source || 'manual'}
                </span>
              </div>
            </div>

            {Array.isArray(contact.tags) && contact.tags.length > 0 && (
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Tags</div>
                <div className="flex flex-wrap gap-1">
                  {contact.tags.map((tag: string) => (
                    <span key={tag} className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-white text-slate-700 border border-slate-200 font-medium">
                      <Tag className="w-2.5 h-2.5 text-slate-400" /> {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Custom Fields Card */}
          {customDefs.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-sky-600" /> Custom Fields
              </div>

              <div className="space-y-3 text-xs">
                {customDefs.map((def) => {
                  const val = customValuesMap[def.id] || '';
                  return (
                    <div key={def.id}>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">{def.label}</label>
                      <input
                        type="text"
                        defaultValue={typeof val === 'string' ? val : JSON.stringify(val)}
                        onBlur={(e) => handleSaveCustomValue(def.id, e.target.value)}
                        placeholder={`Enter ${def.label.toLowerCase()}...`}
                        className="w-full px-2.5 py-1 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-sky-500"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tasks Widget Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <CheckSquare className="w-4 h-4 text-sky-600" /> Tasks ({contact.tasks?.length || 0})
              </div>
              <button
                onClick={() => setShowTaskModal(true)}
                className="text-sky-600 hover:text-sky-700 text-xs font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Task
              </button>
            </div>

            <div className="space-y-2">
              {contact.tasks?.map((task: any) => (
                <div key={task.id} className="flex items-start gap-2 text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg">
                  <input
                    type="checkbox"
                    checked={task.status === 'COMPLETED'}
                    onChange={() => handleToggleTaskStatus(task.id, task.status)}
                    className="mt-0.5 rounded text-sky-600"
                  />
                  <div className={task.status === 'COMPLETED' ? 'line-through text-slate-400' : 'text-slate-800 font-medium'}>
                    {task.title}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Activity Timeline & Opportunities */}
        <div className="md:col-span-2 space-y-6">
          {/* Opportunities Section */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <KanbanSquare className="w-4 h-4 text-sky-600" /> Associated Opportunities ({contact.opportunities?.length || 0})
            </div>

            <div className="space-y-2">
              {contact.opportunities?.map((opp: any) => (
                <div key={opp.id} className="p-3 border border-slate-200 rounded-lg flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div>
                    <Link href={`/opportunities/${opp.id}`} className="font-bold text-xs text-slate-900 hover:text-sky-600 hover:underline">
                      {opp.title}
                    </Link>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      Stage: {opp.stage?.name} • Pipeline: {opp.pipeline?.name}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-bold text-emerald-700 text-xs">${Number(opp.value).toFixed(2)}</div>
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                      {opp.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Add Note / Activity Form */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-sky-600" /> Add Note or Log Activity
            </div>

            <form onSubmit={handleAddNote} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Note title or quick summary..."
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-sky-500"
              />
              <textarea
                rows={2}
                placeholder="Details..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-sky-500"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-1"
                >
                  <Send className="w-3 h-3" /> Save Note
                </button>
              </div>
            </form>
          </div>

          {/* Activity Timeline */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-sky-600" /> Activity Timeline ({contact.activities?.length || 0})
            </div>

            <div className="divide-y divide-slate-100">
              {contact.activities?.map((act: any) => (
                <div key={act.id} className="py-2.5 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900">{act.title}</span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {new Date(act.createdAt).toLocaleString()}
                    </span>
                  </div>
                  {act.description && <p className="text-xs text-slate-600">{act.description}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h2 className="text-base font-bold text-slate-900 mb-4">Add Task for Contact</h2>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Task Title *</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Call client regarding quote details"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs bg-sky-600 hover:bg-sky-500 text-white font-semibold rounded-lg shadow-sm"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
