'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import {
  Users,
  Search,
  Plus,
  Tag,
  Globe,
  Phone,
  Mail,
  Archive,
  RotateCcw,
  Download,
  Upload,
  Eye,
  SlidersHorizontal,
  CheckSquare,
  Sparkles,
} from 'lucide-react';

export default function ContactsPage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const activeTenant = user?.tenants?.[0];

  const [activeTab, setActiveTab] = useState<'contacts' | 'smart_lists' | 'tasks'>('contacts');
  const [contacts, setContacts] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([]);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [csvContent, setCsvContent] = useState('');
  const [importSummary, setImportSummary] = useState<any>(null);

  // Form states
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [source, setSource] = useState('manual');
  const [tagsInput, setTagsInput] = useState('');

  const fetchContacts = async () => {
    if (!activeTenant?.tenantId) return;
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (search) query.set('search', search);
      if (sourceFilter) query.set('source', sourceFilter);
      if (showArchived) query.set('includeArchived', 'true');

      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/contacts?${query.toString()}`);
      const data = await res.json();
      if (data.contacts) {
        setContacts(data.contacts);
      }
    } catch (err) {
      console.error('Failed to fetch contacts:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async () => {
    if (!activeTenant?.tenantId) return;
    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/tasks`);
      const data = await res.json();
      if (data.tasks) setTasks(data.tasks);
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
    }
  };

  useEffect(() => {
    fetchContacts();
    fetchTasks();
  }, [activeTenant?.tenantId, search, sourceFilter, showArchived]);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedContactIds(contacts.map((c) => c.id));
    } else {
      setSelectedContactIds([]);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedContactIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleCreateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTenant?.tenantId) return;

    try {
      const tags = tagsInput.split(',').map((t) => t.trim()).filter(Boolean);
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/contacts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone,
          source,
          tags,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setShowAddModal(false);
        setFirstName('');
        setLastName('');
        setEmail('');
        setPhone('');
        setSource('manual');
        setTagsInput('');
        fetchContacts();
      } else {
        alert(data.error || 'Failed to create contact');
      }
    } catch (err) {
      console.error('Error creating contact:', err);
    }
  };

  const handleArchiveToggle = async (contactId: string, isCurrentlyArchived: boolean) => {
    if (!activeTenant?.tenantId) return;
    const action = isCurrentlyArchived ? 'restore' : 'archive';

    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/contacts/${contactId}/archive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });

      const data = await res.json();
      if (data.success) {
        fetchContacts();
      } else {
        alert(data.error || 'Operation failed');
      }
    } catch (err) {
      console.error('Archive toggle failed:', err);
    }
  };

  const handleExportCsv = () => {
    if (!activeTenant?.tenantId) return;
    window.open(`/api/tenants/${activeTenant.tenantId}/contacts/export`, '_blank');
  };

  const handleImportCsv = async () => {
    if (!activeTenant?.tenantId || !csvContent) return;
    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/contacts/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csvContent }),
      });

      const data = await res.json();
      if (data.success) {
        setImportSummary(data.summary);
        fetchContacts();
      } else {
        alert(data.error || 'CSV import failed');
      }
    } catch (err) {
      console.error('Error importing CSV:', err);
    }
  };

  return (
    <div className="space-y-3">
      {/* Top Header & Secondary Module Tabs */}
      <div className="bg-white border border-slate-200 rounded-lg p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-sky-600" />
            <h1 className="text-base font-bold text-slate-900">Contacts Workspace</h1>
          </div>

          {/* Secondary Top Tabs */}
          <div className="flex items-center gap-1 border-l border-slate-200 pl-4 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('contacts')}
              className={`px-3 py-1 rounded transition-colors ${
                activeTab === 'contacts' ? 'bg-sky-50 text-sky-700 font-bold border border-sky-200' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Contacts ({contacts.length})
            </button>
            <button
              onClick={() => setActiveTab('smart_lists')}
              className={`px-3 py-1 rounded transition-colors ${
                activeTab === 'smart_lists' ? 'bg-sky-50 text-sky-700 font-bold border border-sky-200' : 'text-slate-400 hover:bg-slate-100'
              }`}
            >
              Smart Lists <span className="text-[9px] font-mono font-bold bg-slate-100 text-slate-500 px-1 rounded">Future</span>
            </button>
            <button
              onClick={() => setActiveTab('tasks')}
              className={`px-3 py-1 rounded transition-colors ${
                activeTab === 'tasks' ? 'bg-sky-50 text-sky-700 font-bold border border-sky-200' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Tasks ({tasks.length})
            </button>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded transition-colors border border-slate-300"
          >
            <Download className="w-3.5 h-3.5" /> Export
          </button>
          <button
            onClick={() => { setImportSummary(null); setShowImportModal(true); }}
            className="flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded transition-colors border border-slate-300"
          >
            <Upload className="w-3.5 h-3.5" /> Import
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1 px-3 py-1 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> Add Contact
          </button>
        </div>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'contacts' && (
        <div className="space-y-3">
          {/* Compact Filter Toolbar */}
          <div className="bg-white border border-slate-200 rounded-lg p-2.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
            <div className="flex flex-1 items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                <input
                  type="text"
                  placeholder="Quick search by name, email, phone..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1 bg-slate-50 border border-slate-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="px-2.5 py-1 bg-slate-50 border border-slate-300 rounded text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-sky-500"
              >
                <option value="">All Lead Sources</option>
                <option value="website_quote_form">Website Quote Form</option>
                <option value="website_booking">Website Booking</option>
                <option value="missed_call">Missed Call</option>
                <option value="sms">SMS</option>
                <option value="manual">Manual</option>
                <option value="referral">Referral</option>
              </select>
            </div>

            <button
              onClick={() => setShowArchived(!showArchived)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold transition-colors border ${
                showArchived
                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                  : 'bg-slate-50 text-slate-600 border-slate-300 hover:bg-slate-100'
              }`}
            >
              <Archive className="w-3.5 h-3.5" />
              <span>{showArchived ? 'Showing Archived' : 'Show Archived'}</span>
            </button>
          </div>

          {/* Dense Operational Contacts Table */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-500">Loading contacts database...</div>
            ) : contacts.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">No contacts found matching search criteria.</div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[10px] tracking-wider">
                  <tr>
                    <th className="px-3 py-2 w-8">
                      <input
                        type="checkbox"
                        onChange={handleSelectAll}
                        checked={selectedContactIds.length === contacts.length && contacts.length > 0}
                        className="rounded text-sky-600 focus:ring-0"
                      />
                    </th>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2">Phone</th>
                    <th className="px-3 py-2">Email</th>
                    <th className="px-3 py-2">Source</th>
                    <th className="px-3 py-2">Tags</th>
                    <th className="px-3 py-2">Deals</th>
                    <th className="px-3 py-2">Created</th>
                    <th className="px-3 py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {contacts.map((contact) => {
                    const isSelected = selectedContactIds.includes(contact.id);
                    const initials = `${contact.firstName?.[0] || ''}${contact.lastName?.[0] || ''}`.toUpperCase();

                    return (
                      <tr
                        key={contact.id}
                        className={`hover:bg-slate-50 transition-colors ${
                          isSelected ? 'bg-sky-50/50' : contact.archivedAt ? 'bg-slate-50 opacity-60' : ''
                        }`}
                      >
                        <td className="px-3 py-2">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleSelect(contact.id)}
                            className="rounded text-sky-600 focus:ring-0"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-slate-800 text-sky-400 font-mono font-bold text-[10px] flex items-center justify-center flex-shrink-0">
                              {initials || 'C'}
                            </span>
                            <Link href={`/contacts/${contact.id}`} className="font-bold text-slate-900 hover:text-sky-600 hover:underline">
                              {contact.firstName} {contact.lastName}
                            </Link>
                            {contact.archivedAt && (
                              <span className="text-[9px] font-mono font-bold bg-amber-100 text-amber-800 px-1 py-0.2 rounded uppercase">
                                Archived
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-2 font-mono text-slate-600 text-[11px]">
                          {contact.phone || '—'}
                        </td>
                        <td className="px-3 py-2 text-slate-600 text-[11px]">
                          {contact.email || '—'}
                        </td>
                        <td className="px-3 py-2">
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono bg-purple-50 text-purple-700 border border-purple-200 font-semibold">
                            <Globe className="w-2.5 h-2.5 text-purple-500" />
                            {contact.source || 'manual'}
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex flex-wrap gap-1">
                            {Array.isArray(contact.tags) &&
                              contact.tags.map((tag: string) => (
                                <span key={tag} className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[9px] bg-slate-100 text-slate-700 border border-slate-200 font-medium">
                                  <Tag className="w-2 h-2 text-slate-400" /> {tag}
                                </span>
                              ))}
                          </div>
                        </td>
                        <td className="px-3 py-2 font-mono font-semibold text-slate-700">
                          {contact.opportunities?.length || 0}
                        </td>
                        <td className="px-3 py-2 font-mono text-[10px] text-slate-500">
                          {new Date(contact.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-3 py-2 text-right space-x-2">
                          <Link
                            href={`/contacts/${contact.id}`}
                            className="inline-flex items-center gap-0.5 text-sky-600 hover:text-sky-700 font-semibold text-[11px] hover:underline"
                          >
                            <Eye className="w-3 h-3" /> View
                          </Link>
                          <button
                            onClick={() => handleArchiveToggle(contact.id, !!contact.archivedAt)}
                            className="text-slate-400 hover:text-amber-600 transition-colors"
                            title={contact.archivedAt ? 'Restore Contact' : 'Archive Contact'}
                          >
                            {contact.archivedAt ? <RotateCcw className="w-3 h-3 text-emerald-600" /> : <Archive className="w-3 h-3" />}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Smart Lists Tab Placeholder */}
      {activeTab === 'smart_lists' && (
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center space-y-3">
          <SlidersHorizontal className="w-8 h-8 text-sky-600 mx-auto" />
          <h2 className="text-base font-bold text-slate-900">Smart Lists & Segment Filters</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Save custom segmented contact views (e.g. VIP Ceramic Clients, Uncontacted Quote Leads) for rapid filtering and bulk messaging.
          </p>
        </div>
      )}

      {/* Tasks Tab */}
      {activeTab === 'tasks' && (
        <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
          <div className="font-bold text-xs text-slate-800 uppercase tracking-wider">Follow-Up Tasks ({tasks.length})</div>
          <div className="space-y-2">
            {tasks.map((task) => (
              <div key={task.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-start gap-2 text-xs">
                <CheckSquare className="w-4 h-4 text-sky-600 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900">{task.title}</div>
                  {task.contact && (
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      Contact: {task.contact.firstName} {task.contact.lastName}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Contact Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h2 className="text-base font-bold text-slate-900 mb-4">Create New Contact</h2>
            <form onSubmit={handleCreateContact} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Last Name</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Lead Source</label>
                <input
                  type="text"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  placeholder="website_quote_form, referral"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="VIP, Lead, Ceramic"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-sky-500"
                />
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
                  Create Contact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CSV Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Import Contacts from CSV</h2>
            <p className="text-xs text-slate-500">
              Paste CSV text formatted with headers: <code>First Name, Last Name, Email, Phone, Source</code>
            </p>

            <textarea
              rows={5}
              value={csvContent}
              onChange={(e) => setCsvContent(e.target.value)}
              placeholder={`First Name,Last Name,Email,Phone,Source\nJohn,Doe,john@example.com,+15550192834,website`}
              className="w-full p-3 font-mono text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-sky-500"
            />

            {importSummary && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-mono">
                Imported: {importSummary.imported} | Skipped: {importSummary.skipped} | Invalid: {importSummary.invalid}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleImportCsv}
                className="px-4 py-1.5 text-xs bg-sky-600 hover:bg-sky-500 text-white font-semibold rounded-lg shadow-sm"
              >
                Run Import
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
