'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import {
  MessageSquare,
  Search,
  User,
  Mail,
  Phone,
  Tag,
  Globe,
  KanbanSquare,
  CheckSquare,
  Send,
  Sparkles,
  Clock,
  FileText,
  ChevronRight,
  Info,
} from 'lucide-react';

export default function ConversationsPage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const activeTenant = user?.tenants?.[0];

  const [contacts, setContacts] = useState<any[]>([]);
  const [selectedContact, setSelectedContact] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Message composer
  const [channel, setChannel] = useState<'SMS' | 'EMAIL'>('SMS');
  const [messageText, setMessageText] = useState('');
  const [messagesHistory, setMessagesHistory] = useState<any[]>([]);

  // Right pane details
  const [contactDetail, setContactDetail] = useState<any>(null);

  const fetchContactsForThreads = async () => {
    if (!activeTenant?.tenantId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/contacts`);
      const data = await res.json();
      if (data.contacts && data.contacts.length > 0) {
        setContacts(data.contacts);
        setSelectedContact(data.contacts[0]);
      }
    } catch (err) {
      console.error('Failed to fetch conversation threads:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchContactDetails = async (contactId: string) => {
    if (!activeTenant?.tenantId || !contactId) return;
    try {
      const res = await fetch(`/api/tenants/${activeTenant.tenantId}/contacts/${contactId}`);
      const data = await res.json();
      if (data.contact) {
        setContactDetail(data.contact);

        // Pre-populate realistic conversation transcript history using activity history
        const history: any[] = [];
        if (data.contact.createdAt) {
          history.push({
            id: 'm-0',
            sender: 'system',
            text: `Conversation initialized via ${data.contact.source || 'website_quote_form'}`,
            timestamp: new Date(data.contact.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          });
        }
        if (data.contact.activities) {
          data.contact.activities.forEach((act: any, idx: number) => {
            history.push({
              id: `m-${idx + 1}`,
              sender: 'contact',
              text: `${act.title}: ${act.description || ''}`.trim(),
              timestamp: new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            });
          });
        }
        setMessagesHistory(history);
      }
    } catch (err) {
      console.error('Failed to fetch contact details:', err);
    }
  };

  useEffect(() => {
    fetchContactsForThreads();
  }, [activeTenant?.tenantId]);

  useEffect(() => {
    if (selectedContact?.id) {
      fetchContactDetails(selectedContact.id);
    }
  }, [selectedContact?.id]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;

    const newMsg = {
      id: `m-new-${Date.now()}`,
      sender: 'user',
      text: messageText,
      channel,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessagesHistory((prev) => [...prev, newMsg]);
    setMessageText('');
  };

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col space-y-3 -m-4 p-4 bg-slate-100 overflow-hidden">
      {/* Module Title Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-between shadow-sm flex-shrink-0">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-sky-600" />
          <h1 className="text-base font-bold text-slate-900">Conversations Workspace</h1>
          <span className="text-[10px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded">
            Integrated Messaging Shell
          </span>
        </div>
        <div className="text-xs text-slate-500 font-mono">
          Unified Inbox (SMS / Email)
        </div>
      </div>

      {/* 3-Pane Split View Layout */}
      <div className="flex-1 flex gap-3 overflow-hidden">
        {/* PANE 1 (LEFT): Conversation Threads List (280px) */}
        <div className="w-72 bg-white border border-slate-200 rounded-lg flex flex-col overflow-hidden shadow-sm flex-shrink-0">
          <div className="p-2.5 border-b border-slate-200 space-y-2 bg-slate-50">
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 uppercase tracking-wider">
              <span>Recents</span>
              <span className="text-[10px] font-mono bg-sky-100 text-sky-800 px-1.5 py-0.2 rounded">{contacts.length}</span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
              <input
                type="text"
                placeholder="Search conversations..."
                className="w-full pl-8 pr-3 py-1 bg-white border border-slate-300 rounded text-xs focus:ring-1 focus:ring-sky-500"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loading ? (
              <div className="p-4 text-center text-xs text-slate-400">Loading threads...</div>
            ) : contacts.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">No conversation threads found.</div>
            ) : (
              contacts.map((c) => {
                const isSelected = selectedContact?.id === c.id;
                const initials = `${c.firstName?.[0] || ''}${c.lastName?.[0] || ''}`.toUpperCase();

                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedContact(c)}
                    className={`w-full text-left p-3 flex items-start gap-2.5 transition-colors ${
                      isSelected ? 'bg-sky-50 border-l-4 border-sky-600 pl-2' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span className="w-8 h-8 rounded-full bg-slate-800 text-sky-400 font-mono font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                      {initials || 'C'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-900 truncate">{c.firstName} {c.lastName}</span>
                        <span className="text-[9px] font-mono text-slate-400">Recent</span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {c.source ? `Lead via ${c.source}` : c.email || c.phone || 'New conversation thread'}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* PANE 2 (CENTER): Active Conversation History & Message Composer (flex-1) */}
        <div className="flex-1 bg-white border border-slate-200 rounded-lg flex flex-col overflow-hidden shadow-sm">
          {selectedContact ? (
            <>
              {/* Header */}
              <div className="p-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-slate-800 text-sky-400 font-mono font-bold text-xs flex items-center justify-center">
                    {`${selectedContact.firstName?.[0] || ''}${selectedContact.lastName?.[0] || ''}`.toUpperCase()}
                  </span>
                  <div>
                    <h2 className="text-xs font-bold text-slate-900">
                      {selectedContact.firstName} {selectedContact.lastName}
                    </h2>
                    <div className="text-[10px] text-slate-500 font-mono">
                      {selectedContact.phone || selectedContact.email || 'No Direct Number'}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[9px] font-mono bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded font-semibold">
                    Source: {selectedContact.source || 'manual'}
                  </span>
                </div>
              </div>

              {/* Message Transcript Area */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50">
                {messagesHistory.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${
                      m.sender === 'user' ? 'items-end' : m.sender === 'system' ? 'items-center' : 'items-start'
                    }`}
                  >
                    {m.sender === 'system' ? (
                      <span className="text-[10px] font-mono bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full my-1">
                        {m.text}
                      </span>
                    ) : (
                      <div
                        className={`max-w-md p-3 rounded-xl text-xs space-y-1 ${
                          m.sender === 'user'
                            ? 'bg-sky-600 text-white rounded-br-none shadow-sm'
                            : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-sm'
                        }`}
                      >
                        <p>{m.text}</p>
                        <div className={`text-[9px] font-mono text-right ${m.sender === 'user' ? 'text-sky-200' : 'text-slate-400'}`}>
                          {m.channel ? `[${m.channel}] ` : ''}{m.timestamp}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Message Composer Area */}
              <div className="p-3 border-t border-slate-200 bg-white space-y-2 flex-shrink-0">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1 font-semibold">
                    <button
                      type="button"
                      onClick={() => setChannel('SMS')}
                      className={`px-2.5 py-0.5 rounded text-[11px] font-bold ${
                        channel === 'SMS' ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      SMS
                    </button>
                    <button
                      type="button"
                      onClick={() => setChannel('EMAIL')}
                      className={`px-2.5 py-0.5 rounded text-[11px] font-bold ${
                        channel === 'EMAIL' ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      Email
                    </button>
                  </div>

                  <span className="text-[10px] text-slate-400 font-mono">Simulated Outbound Messenger</span>
                </div>

                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder={`Type ${channel} message to ${selectedContact.firstName}...`}
                    className="flex-1 px-3 py-1.5 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-sky-500"
                  />
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded transition-colors flex items-center gap-1 shadow-sm"
                  >
                    <Send className="w-3.5 h-3.5" /> Send
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-xs text-slate-400">Select a conversation thread on the left.</div>
          )}
        </div>

        {/* PANE 3 (RIGHT): Contact CRM Context Drawer (300px) */}
        <div className="w-80 bg-white border border-slate-200 rounded-lg p-3 space-y-4 overflow-y-auto shadow-sm flex-shrink-0">
          {contactDetail ? (
            <>
              {/* Profile Card */}
              <div className="border-b border-slate-100 pb-3 text-center space-y-1">
                <span className="w-12 h-12 rounded-full bg-slate-800 text-sky-400 font-mono font-bold text-base flex items-center justify-center mx-auto shadow-sm">
                  {`${contactDetail.firstName?.[0] || ''}${contactDetail.lastName?.[0] || ''}`.toUpperCase()}
                </span>
                <h3 className="font-bold text-sm text-slate-900">{contactDetail.firstName} {contactDetail.lastName}</h3>
                <Link href={`/contacts/${contactDetail.id}`} className="text-[11px] text-sky-600 hover:underline font-semibold block">
                  View Full Profile →
                </Link>
              </div>

              {/* Contact Details */}
              <div className="space-y-2 text-xs border-b border-slate-100 pb-3">
                <div className="font-bold text-[10px] text-slate-400 uppercase tracking-wider">Contact Info</div>
                {contactDetail.email && (
                  <div className="flex items-center gap-2 text-slate-700">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate">{contactDetail.email}</span>
                  </div>
                )}
                {contactDetail.phone && (
                  <div className="flex items-center gap-2 text-slate-700 font-mono">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{contactDetail.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-slate-700">
                  <Globe className="w-3.5 h-3.5 text-purple-500" />
                  <span className="text-[10px] font-mono text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200 font-semibold">
                    {contactDetail.source || 'manual'}
                  </span>
                </div>
              </div>

              {/* Associated Opportunities */}
              <div className="space-y-2 border-b border-slate-100 pb-3">
                <div className="font-bold text-[10px] text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <KanbanSquare className="w-3 h-3 text-sky-600" /> Deals ({contactDetail.opportunities?.length || 0})
                </div>
                {contactDetail.opportunities?.map((opp: any) => (
                  <div key={opp.id} className="p-2 bg-slate-50 border border-slate-200 rounded text-xs">
                    <Link href={`/opportunities/${opp.id}`} className="font-bold text-slate-900 hover:text-sky-600 hover:underline block truncate">
                      {opp.title}
                    </Link>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1 font-mono">
                      <span>{opp.stage?.name}</span>
                      <span className="font-bold text-emerald-700">${Number(opp.value).toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tasks */}
              <div className="space-y-2">
                <div className="font-bold text-[10px] text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <CheckSquare className="w-3 h-3 text-sky-600" /> Tasks ({contactDetail.tasks?.length || 0})
                </div>
                {contactDetail.tasks?.map((t: any) => (
                  <div key={t.id} className="p-2 bg-slate-50 border border-slate-200 rounded text-xs flex items-center justify-between">
                    <span className="truncate">{t.title}</span>
                    <span className="text-[9px] font-mono bg-sky-50 text-sky-700 px-1 rounded">{t.status}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-xs text-slate-400 italic">Select thread to view contact context.</div>
          )}
        </div>
      </div>
    </div>
  );
}
