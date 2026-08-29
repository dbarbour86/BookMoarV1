'use client';

import { FileSpreadsheet, Plus, Globe, Code, Copy, CheckCircle2 } from 'lucide-react';

export default function FormsPage() {
  const forms = [
    {
      id: 'f1',
      name: 'Website Quote Request Form',
      submissions: 12,
      siteName: 'Apex Auto Detail Official Website',
      publicKey: 'bm_pk_live_demo_site_apex_01',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-sky-600" /> Forms & Lead Capture
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Website intake forms powered by Public API site key resolution.
          </p>
        </div>

        <button className="flex items-center gap-2 px-3.5 py-2 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded-lg transition-colors shadow-sm">
          <Plus className="w-4 h-4" /> Create Form
        </button>
      </div>

      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[10px] tracking-wider">
            <tr>
              <th className="px-4 py-3">Form Name</th>
              <th className="px-4 py-3">Submissions</th>
              <th className="px-4 py-3">Linked Website Site</th>
              <th className="px-4 py-3">Public Site Key</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {forms.map((form) => (
              <tr key={form.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 font-semibold text-slate-900">{form.name}</td>
                <td className="px-4 py-3 font-mono font-bold text-sky-700">{form.submissions}</td>
                <td className="px-4 py-3 text-slate-600 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-slate-400" />
                  <span>{form.siteName}</span>
                </td>
                <td className="px-4 py-3 font-mono text-[10px] text-slate-500">
                  <span className="bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                    {form.publicKey}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
