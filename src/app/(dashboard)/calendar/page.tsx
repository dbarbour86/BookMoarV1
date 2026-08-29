'use client';

import { Calendar, Plus, Clock, User, CheckCircle2 } from 'lucide-react';

export default function CalendarPage() {
  const appointments = [
    {
      id: 'a1',
      title: 'Ceramic Detail & Polish',
      contactName: 'Sarah Jenkins',
      status: 'CONFIRMED',
      startAt: '2026-08-31 09:00 AM',
      endAt: '2026-08-31 01:00 PM',
      timezone: 'America/New_York',
      notes: 'Customer requested loaner vehicle info',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-sky-600" /> Calendar & Appointments Foundation
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Relational model foundation connecting Contacts, Opportunities, and Payments.
          </p>
        </div>

        <button className="flex items-center gap-2 px-3.5 py-2 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded-lg transition-colors shadow-sm">
          <Plus className="w-4 h-4" /> Schedule Appointment
        </button>
      </div>

      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white">
        <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-700 uppercase tracking-wider">
          Upcoming Scheduled Appointments
        </div>

        <div className="divide-y divide-slate-200">
          {appointments.map((appt) => (
            <div key={appt.id} className="p-4 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                  <span>{appt.title}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                    {appt.status}
                  </span>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-600">
                  <div className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>{appt.contactName}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{appt.startAt} - {appt.endAt} ({appt.timezone})</span>
                  </div>
                </div>

                {appt.notes && (
                  <div className="text-xs text-slate-500 italic mt-1">
                    Note: {appt.notes}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
