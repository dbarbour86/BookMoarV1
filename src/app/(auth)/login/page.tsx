'use client';

import { useState } from 'react';
import { signIn, getSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Lock, Mail, ShieldAlert, Sparkles, Building2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      setError('Invalid email or password credentials');
    } else {
      const session = await getSession();
      const user = session?.user as any;
      if (user?.globalRole === 'MASTER_ADMIN') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
      router.refresh();
    }
  };

  const loginAs = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-slate-900 text-white">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="flex justify-center items-center gap-2 text-sky-400 font-bold text-3xl mb-2">
          <Sparkles className="w-8 h-8" />
          <span>BOOK MOAR</span>
        </div>
        <h2 className="text-xl font-medium text-slate-300">Multi-Tenant CRM & Automation Engine</h2>
        <p className="text-xs text-slate-400 mt-1">Platform Admin Directory & Client CRM Workspace</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-800 py-8 px-4 shadow-xl border border-slate-700 sm:rounded-xl sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-900/50 border border-red-500/50 text-red-200 text-sm p-3 rounded-md flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-400 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-md text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                  placeholder="admin@bookmoar.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-md text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-semibold text-white bg-sky-600 hover:bg-sky-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Authenticating...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="mt-8 border-t border-slate-700 pt-6">
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-3 text-center">
              Quick Presets for Testing
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => loginAs('admin@bookmoar.com', 'adminpass123')}
                className="w-full text-left px-3 py-2 rounded border border-slate-700 bg-slate-900 hover:bg-slate-750 text-xs text-slate-300 flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Master Admin (Lands on Platform Directory)</span>
                </div>
                <span className="text-slate-500 text-[10px]">admin@bookmoar.com</span>
              </button>

              <button
                type="button"
                onClick={() => loginAs('derek@apexdetail.com', 'userpass123')}
                className="w-full text-left px-3 py-2 rounded border border-slate-700 bg-slate-900 hover:bg-slate-750 text-xs text-slate-300 flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Building2 className="w-3.5 h-3.5 text-sky-400" />
                  <span>Apex Auto Detail (Mobile Detailer)</span>
                </div>
                <span className="text-slate-500 text-[10px]">derek@apexdetail.com</span>
              </button>

              <button
                type="button"
                onClick={() => loginAs('john@summitroofing.com', 'userpass123')}
                className="w-full text-left px-3 py-2 rounded border border-slate-700 bg-slate-900 hover:bg-slate-750 text-xs text-slate-300 flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Summit Roofing (Contractor)</span>
                </div>
                <span className="text-slate-500 text-[10px]">john@summitroofing.com</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
