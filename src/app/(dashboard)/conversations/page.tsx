'use client';

import { MessageSquare, Send, Phone, User, MessageCircle } from 'lucide-react';

export default function ConversationsPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-sky-600" /> Conversations & Messaging
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Unified 2-way SMS & Email communications shell decoupled from external providers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[500px] border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white">
        {/* Thread List */}
        <div className="border-r border-slate-200 bg-slate-50 p-3 space-y-2">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1">Recent Threads</div>
          <div className="p-3 bg-white border border-sky-200 rounded-lg shadow-sm cursor-pointer">
            <div className="flex justify-between items-center mb-1">
              <span className="font-semibold text-xs text-slate-900">Sarah Jenkins</span>
              <span className="text-[10px] text-slate-400">10:42 AM</span>
            </div>
            <p className="text-xs text-slate-600 line-clamp-1">Hi, is there loaner vehicle available?</p>
            <div className="mt-1.5 flex items-center gap-1">
              <span className="px-1.5 py-0.5 rounded text-[9px] bg-sky-50 text-sky-700 font-mono font-semibold">SMS</span>
            </div>
          </div>
        </div>

        {/* Message Thread View */}
        <div className="md:col-span-2 flex flex-col justify-between p-4">
          <div className="border-b border-slate-200 pb-3 flex justify-between items-center">
            <div>
              <div className="font-bold text-sm text-slate-900">Sarah Jenkins</div>
              <div className="text-[10px] text-slate-500">+15550192834 • Ceramic Coating Lead</div>
            </div>
          </div>

          <div className="flex-1 py-4 space-y-3 overflow-y-auto">
            <div className="flex justify-start">
              <div className="bg-slate-100 text-slate-800 p-3 rounded-xl max-w-sm text-xs">
                Hi! I saw your ceramic coating options on your site. Is there a loaner vehicle available for full-day service?
              </div>
            </div>
            <div className="flex justify-end">
              <div className="bg-sky-600 text-white p-3 rounded-xl max-w-sm text-xs shadow-sm">
                Hi Sarah! Yes, we have complimentary loaner vehicles available upon request. Your appointment for Monday is confirmed!
              </div>
            </div>
          </div>

          {/* Reply Bar */}
          <div className="pt-3 border-t border-slate-200 flex gap-2">
            <input
              type="text"
              placeholder="Type your message..."
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button className="px-4 py-2 bg-sky-600 text-white rounded-lg text-xs font-semibold hover:bg-sky-500 transition-colors flex items-center gap-1">
              <Send className="w-3.5 h-3.5" /> Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
