'use client';

import { useSession, signOut } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  Calendar,
  KanbanSquare,
  CreditCard,
  Zap,
  Globe,
  Star,
  BarChart3,
  Settings,
  Sparkles,
  ChevronDown,
  LogOut,
  ShieldAlert,
  ArrowLeft,
  Building2,
} from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const isPlatformAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');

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

  // Resolve active tenant:
  // Only set default tenant if NOT on platform admin route (/admin) and activeTenantId is empty
  useEffect(() => {
    if (!isPlatformAdminRoute && tenants.length > 0 && !activeTenantId) {
      setActiveTenantId(tenants[0].tenantId);
    }
  }, [tenants, activeTenantId, isPlatformAdminRoute]);

  // Fetch tenant features when active tenant changes
  useEffect(() => {
    if (!activeTenantId || isPlatformAdminRoute) return;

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
  }, [activeTenantId, isPlatformAdminRoute]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-sky-400 animate-spin" />
          <span className="text-sm font-medium">Loading Book Moar CRM...</span>
        </div>
      </div>
    );
  }

  if (!session) return null;

  const currentTenant = tenants.find((t: any) => t.tenantId === activeTenantId) || tenants[0];

  const coreNavItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, requiredFeature: null },
    { name: 'Contacts', href: '/contacts', icon: Users, requiredFeature: null },
    { name: 'Conversations', href: '/conversations', icon: MessageSquare, requiredFeature: 'sms' },
    { name: 'Calendar', href: '/calendar', icon: Calendar, requiredFeature: 'calendar' },
    { name: 'Opportunities', href: '/pipeline', icon: KanbanSquare, requiredFeature: 'pipeline' },
    { name: 'Payments', href: '/payments', icon: CreditCard, requiredFeature: 'payments' },
  ];

  const marketingNavItems = [
    { name: 'Automation', href: '/automations', icon: Zap, requiredFeature: null },
    { name: 'Sites / Forms', href: '/forms', icon: Globe, requiredFeature: 'forms' },
    { name: 'Reputation', href: '/reputation', icon: Star, requiredFeature: 'review_requests' },
  ];

  const insightsNavItems = [
    { name: 'Reporting', href: '/reporting', icon: BarChart3, requiredFeature: null },
  ];

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-100 overflow-hidden">
      {/* Master Admin Alert Banner (Only when viewing tenant workspace) */}
      {isMasterAdmin && !isPlatformAdminRoute && (
        <div className="bg-amber-500 text-slate-950 px-4 py-1.5 text-xs font-bold flex items-center justify-between border-b border-amber-600 shadow-sm z-50">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-slate-950" />
            <span>PLATFORM ADMIN VIEWING TENANT: <strong>{currentTenant?.tenantName || 'Tenant Workspace'}</strong></span>
          </div>
          <Link
            href="/admin"
            className="flex items-center gap-1 bg-slate-900 text-amber-400 hover:bg-slate-800 px-2.5 py-0.5 rounded transition-colors text-[11px] font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Book Moar Admin
          </Link>
        </div>
      )}

      {/* Main Workspace Split Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Compact Left Navigation Rail */}
        <aside className="w-56 bg-slate-950 text-slate-300 flex flex-col justify-between border-r border-slate-800 flex-shrink-0">
          <div>
            {/* Logo */}
            <div className="p-3.5 border-b border-slate-800 flex items-center justify-between">
              <Link href={isMasterAdmin ? '/admin' : '/dashboard'} className="flex items-center gap-2 font-bold text-base text-sky-400 tracking-wide">
                <Sparkles className="w-5 h-5 text-sky-400" />
                <span>BOOK MOAR</span>
              </Link>

              {isMasterAdmin && (
                <span className="text-amber-400 text-[10px] font-mono font-bold bg-amber-500/10 border border-amber-500/30 px-1.5 py-0.5 rounded">
                  ADMIN
                </span>
              )}
            </div>

            {/* SIDEBAR RENDER LOGIC */}
            {isPlatformAdminRoute ? (
              /* PLATFORM ADMIN SIDEBAR (When at /admin) */
              <div className="p-2 space-y-4">
                <div className="space-y-1">
                  <div className="px-2 text-[9px] font-bold text-slate-500 uppercase tracking-wider">Platform Administration</div>
                  <Link
                    href="/admin"
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded text-xs font-semibold bg-sky-600/20 text-sky-400 border-l-2 border-sky-400 pl-2"
                  >
                    <Building2 className="w-4 h-4 text-sky-400" />
                    <span>Client Directory</span>
                  </Link>
                </div>
              </div>
            ) : (
              /* TENANT CRM SIDEBAR (When inside tenant CRM workspace) */
              <>
                {/* Active Tenant Dropdown Switcher */}
                {tenants.length > 0 && (
                  <div className="p-3 border-b border-slate-800">
                    <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-500 mb-1">Active Business</label>
                    <div className="relative">
                      <select
                        value={activeTenantId}
                        onChange={(e) => setActiveTenantId(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 text-xs text-slate-200 font-medium py-1.5 pl-2.5 pr-7 rounded-md appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-sky-500"
                      >
                        {tenants.map((t: any) => (
                          <option key={t.tenantId} value={t.tenantId}>
                            {t.tenantName}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-2 pointer-events-none" />
                    </div>
                  </div>
                )}

                {/* Tenant CRM Navigation Groups */}
                <div className="p-2 space-y-4 overflow-y-auto max-h-[calc(100vh-180px)]">
                  {/* CORE WORKSPACE */}
                  <div className="space-y-1">
                    <div className="px-2 text-[9px] font-bold text-slate-500 uppercase tracking-wider">Core Workspace</div>
                    {coreNavItems.map((item) => {
                      const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                      const featureKey = item.requiredFeature;
                      const isEnabled = featureKey ? tenantFeatures[featureKey] ?? false : true;

                      if (!isEnabled) return null;

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={`flex items-center justify-between px-2.5 py-1.5 rounded text-xs font-medium transition-colors ${
                            isActive
                              ? 'bg-sky-600/20 text-sky-400 font-semibold border-l-2 border-sky-400 pl-2'
                              : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <item.icon className={`w-4 h-4 ${isActive ? 'text-sky-400' : 'text-slate-500'}`} />
                            <span>{item.name}</span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>

                  {/* MARKETING & INTEGRATIONS */}
                  <div className="space-y-1">
                    <div className="px-2 text-[9px] font-bold text-slate-500 uppercase tracking-wider">Marketing & Sites</div>
                    {marketingNavItems.map((item) => {
                      const isActive = pathname === item.href || pathname.startsWith(item.href);
                      const featureKey = item.requiredFeature;
                      const isEnabled = featureKey ? tenantFeatures[featureKey] ?? false : true;

                      if (!isEnabled) return null;

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={`flex items-center justify-between px-2.5 py-1.5 rounded text-xs font-medium transition-colors ${
                            isActive
                              ? 'bg-sky-600/20 text-sky-400 font-semibold border-l-2 border-sky-400 pl-2'
                              : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <item.icon className={`w-4 h-4 ${isActive ? 'text-sky-400' : 'text-slate-500'}`} />
                            <span>{item.name}</span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>

                  {/* INSIGHTS */}
                  <div className="space-y-1">
                    <div className="px-2 text-[9px] font-bold text-slate-500 uppercase tracking-wider">Insights</div>
                    {insightsNavItems.map((item) => {
                      const isActive = pathname === item.href || pathname.startsWith(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={`flex items-center justify-between px-2.5 py-1.5 rounded text-xs font-medium transition-colors ${
                            isActive
                              ? 'bg-sky-600/20 text-sky-400 font-semibold border-l-2 border-sky-400 pl-2'
                              : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <item.icon className={`w-4 h-4 ${isActive ? 'text-sky-400' : 'text-slate-500'}`} />
                            <span>{item.name}</span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Bottom Settings & User Footer */}
          <div className="p-3 border-t border-slate-800 space-y-2">
            {!isPlatformAdminRoute && (
              <Link
                href="/settings/features"
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded text-xs font-medium transition-colors ${
                  pathname.startsWith('/settings')
                    ? 'bg-sky-600/20 text-sky-400 font-semibold'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                <Settings className="w-4 h-4 text-slate-500" />
                <span>Settings & Features</span>
              </Link>
            )}

            <div className="pt-2 border-t border-slate-900 flex items-center justify-between">
              <div className="truncate pr-2">
                <div className="text-[11px] font-bold text-slate-200 truncate">{user?.name}</div>
                <div className="text-[9px] text-slate-500 font-mono truncate">{user?.email}</div>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </aside>

        {/* Dense Main Workspace Container */}
        <main className="flex-1 overflow-hidden flex flex-col bg-slate-100">
          <div className="flex-1 overflow-y-auto p-4">{children}</div>
        </main>
      </div>
    </div>
  );
}
