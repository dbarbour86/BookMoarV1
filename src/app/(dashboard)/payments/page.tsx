'use client';

import { CreditCard, DollarSign, Plus, CheckCircle2, Shield, Wallet, Receipt } from 'lucide-react';

export default function PaymentsPage() {
  const paymentMethods = [
    { providerType: 'stripe', name: 'Credit / Debit Card (Stripe)', enabled: true },
    { providerType: 'cash', name: 'Cash / Check (Manual)', enabled: true },
    { providerType: 'paypal', name: 'PayPal Integration', enabled: false },
    { providerType: 'venmo', name: 'Venmo Express', enabled: false },
    { providerType: 'cash_app', name: 'Cash App Pay', enabled: false },
  ];

  const recentPayments = [
    {
      id: 'p1',
      customer: 'Sarah Jenkins',
      amount: 250.00,
      currency: 'USD',
      status: 'PAID',
      paymentMethod: 'card',
      provider: 'stripe',
      paidAt: '2026-08-29 07:15 AM',
      description: 'Deposit for Ceramic Coating',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-sky-600" /> Payments & Invoicing
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Modular payment provider architecture supporting electronic & manual offline payments.
          </p>
        </div>

        <button className="flex items-center gap-2 px-3.5 py-2 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded-lg transition-colors shadow-sm">
          <Plus className="w-4 h-4" /> Record Manual Payment
        </button>
      </div>

      {/* Payment Method Cards */}
      <div>
        <div className="font-bold text-xs text-slate-700 uppercase tracking-wider mb-3">Tenant Configured Payment Methods</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {paymentMethods.map((pm) => (
            <div key={pm.providerType} className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Wallet className="w-4 h-4 text-slate-500" />
                <span className="text-xs font-semibold text-slate-900">{pm.name}</span>
              </div>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                pm.enabled ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-200 text-slate-500'
              }`}>
                {pm.enabled ? 'ENABLED' : 'OFF'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Payments Table */}
      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white">
        <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-700 uppercase tracking-wider flex justify-between items-center">
          <span>Recent Payment Transactions</span>
          <span className="text-[10px] font-mono text-slate-500 font-normal">Prisma Decimal NUMERIC(12,2)</span>
        </div>

        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[10px] tracking-wider">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Method / Provider</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Paid Date</th>
              <th className="px-4 py-3">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {recentPayments.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 font-semibold text-slate-900">{p.customer}</td>
                <td className="px-4 py-3 font-bold font-mono text-emerald-700">
                  ${p.amount.toFixed(2)} {p.currency}
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-sky-50 text-sky-700 border border-sky-200 font-semibold">
                    {p.paymentMethod} ({p.provider})
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" /> {p.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500 font-mono text-[10px]">{p.paidAt}</td>
                <td className="px-4 py-3 text-slate-600 text-[11px]">{p.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
