'use client';

import { useSession, signOut } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  KanbanSquare,
  Calendar,
  MessageSquare,
  Zap,
  CreditCard,
  FileSpreadsheet,
  Settings,
  Sparkles,
  Building2,
  LogOut,
  ChevronDown,
  Lock,
  CheckCircle2,
} from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const [activeTenantId, setActiveTenantId] = useState<string>('');
  const [tenantFeatures, setTenantFeatures] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  const user = session?.user as any;
  const tenants = user?.tenants || [];
  const isMasterAdmin = user?.globalRole === 'MASTER_ADMIN';

  // Set default active tenant
  useEffect(() => {
    if (tenants.length > 0 && !activeTenantId) {
      setActiveTenantId(tenants[0].tenantId);
    }
  }, [tenants, activeTenantId]);

  // Fetch tenant features when active tenant changes
  useEffect(() => {
    if (!activeTenantId) return;

    fetch(`/api/tenants/${activeTenantId}/features`)
      .then((res) => res.json())
      .then((data) => {
        if (data.features) {
          const map: Record<string, boolean> = {};
          data.features.forEach((f: any) => {
            map[f.key] = f.enabled;
          });
          setTenantFeatures(map);
        }
      })
      .catch((err) => console.error('Failed to load tenant features:', err));
  }, [activeTenantId]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-sky-400 animate-spin" />
          <span className="text-sm font-medium">Loading Book Moar CRM...</span>
        </div>
      </div>
    );
  }

  if (!session) return null;

  const currentTenant = tenants.find((t: any) => t.tenantId === activeTenantId) || tenants[0];

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, requiredFeature: null },
    { name: 'Contacts', href: '/contacts', icon: Users, requiredFeature: null },
    { name: 'Pipeline', href: '/pipeline', icon: KanbanSquare, requiredFeature: 'pipeline' },
    { name: 'Calendar', href: '/calendar', icon: Calendar, requiredFeature: 'calendar' },
    { name: 'Conversations', href: '/conversations', icon: MessageSquare, requiredFeature: 'sms' },
    { name: 'Automations', href: '/automations', icon: Zap, requiredFeature: null },
    { name: 'Payments', href: '/payments', icon: CreditCard, requiredFeature: 'payments' },
    { name: 'Forms', href: '/forms', icon: FileSpreadsheet, requiredFeature: 'forms' },
    { name: 'Settings & Features', href: '/settings/features', icon: Settings, requiredFeature: null },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Header */}
      <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-2 font-bold text-xl text-sky-400">
              <Sparkles className="w-6 h-6" />
              <span>BOOK MOAR</span>
            </Link>

            {/* Tenant Switcher */}
            {tenants.length > 0 && (
              <div className="relative">
                <select
                  value={activeTenantId}
                  onChange={(e) => setActiveTenantId(e.target.value)}
                  className="bg-slate-800 border border-slate-700 text-xs text-slate-200 font-medium py-1.5 pl-3 pr-8 rounded-lg appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  {tenants.map((t: any) => (
                    <option key={t.tenantId} value={t.tenantId}>
                      {t.tenantName} ({t.role})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
              </div>
            )}

            {isMasterAdmin && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <Sparkles className="w-3 h-3" /> Master Admin
              </span>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-semibold text-white">{user?.name}</div>
              <div className="text-[10px] text-slate-400">{user?.email}</div>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-6">
        {/* Sidebar */}
        <aside className="w-64 flex-shrink-0">
          <nav className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm space-y-1">
            <div className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              {currentTenant ? currentTenant.tenantName : 'Business Workspace'}
            </div>

            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
              const featureKey = item.requiredFeature;
              const isEnabled = featureKey ? tenantFeatures[featureKey] ?? false : true;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-sky-50 text-sky-700 font-semibold border-l-4 border-sky-600 pl-2.5'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <item.icon className={`w-4 h-4 ${isActive ? 'text-sky-600' : 'text-slate-400'}`} />
                    <span>{item.name}</span>
                  </div>

                  {featureKey && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold ${
                        isEnabled
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-400 border border-slate-200'
                      }`}
                      title={isEnabled ? 'Feature Enabled' : 'Feature Disabled in Settings'}
                    >
                      {isEnabled ? 'ON' : 'OFF'}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Content Area */}
        <main className="flex-1 bg-white border border-slate-200 rounded-xl p-6 shadow-sm min-h-[600px]">
          {children}
        </main>
      </div>
    </div>
  );
}
