'use client';

import { Star, Sparkles, MessageSquare, CheckCircle2 } from 'lucide-react';

export default function ReputationPage() {
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <Star className="w-5 h-5 text-amber-500" />
          <h1 className="text-base font-bold text-slate-900">Reputation & Review Automation</h1>
          <span className="text-[10px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded">
            Feature Module
          </span>
        </div>
      </div>

      {/* Main Content Card */}
      <div className="bg-white border border-slate-200 rounded-lg p-8 text-center space-y-4 shadow-sm">
        <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-500 border border-amber-200 flex items-center justify-center mx-auto shadow-sm">
          <Star className="w-6 h-6" />
        </div>

        <div className="max-w-md mx-auto space-y-2">
          <h2 className="text-lg font-bold text-slate-900">Automated Review Requests</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Automatically request 5-star Google and Facebook reviews from customers after completed appointments and paid invoices.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-lg mx-auto pt-4 text-left text-xs">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
            <div className="font-bold text-slate-900 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> SMS Review Invites
            </div>
            <p className="text-[11px] text-slate-500">Send direct links via SMS post-service.</p>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
            <div className="font-bold text-slate-900 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Negative Review Filter
            </div>
            <p className="text-[11px] text-slate-500">Route low ratings to internal support.</p>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
            <div className="font-bold text-slate-900 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Review Analytics
            </div>
            <p className="text-[11px] text-slate-500">Track rating growth over time.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
