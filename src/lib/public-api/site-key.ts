import { prisma } from '../db';

export interface ResolvedTenantSite {
  siteId: string;
  tenantId: string;
  name: string;
  domain?: string | null;
  allowedOrigins: string[];
}

/**
 * Resolves a Public Site Key (e.g., NEXT_PUBLIC_BOOKMOAR_SITE_KEY) to its Tenant & Site identity.
 * NEVER trusts client-supplied tenantId as proof of tenant identity.
 */
export async function resolvePublicSiteKey(publicKey: string, requestOrigin?: string | null): Promise<ResolvedTenantSite | null> {
  if (!publicKey || typeof publicKey !== 'string') {
    return null;
  }

  const site = await prisma.tenantSite.findUnique({
    where: { publicKey, enabled: true },
    include: { tenant: true },
  });

  if (!site) {
    return null;
  }

  const allowedOrigins = Array.isArray(site.allowedOrigins) ? (site.allowedOrigins as string[]) : [];

  // Optional Origin validation if requestOrigin is provided and allowedOrigins is configured
  if (requestOrigin && allowedOrigins.length > 0) {
    const isAllowed = allowedOrigins.some((origin) => {
      if (origin === '*' || origin === requestOrigin) return true;
      return false;
    });

    if (!isAllowed) {
      console.warn(`[PublicAPI] Forbidden origin "${requestOrigin}" for site key "${publicKey}"`);
      return null;
    }
  }

  return {
    siteId: site.id,
    tenantId: site.tenantId,
    name: site.name,
    domain: site.domain,
    allowedOrigins,
  };
}
