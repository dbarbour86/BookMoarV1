"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolvePublicSiteKey = resolvePublicSiteKey;
const db_1 = require("../db");
/**
 * Resolves a Public Site Key (e.g., NEXT_PUBLIC_BOOKMOAR_SITE_KEY) to its Tenant & Site identity.
 * NEVER trusts client-supplied tenantId as proof of tenant identity.
 * Enforces TenantStatus: SUSPENDED or CANCELLED tenants are rejected.
 */
async function resolvePublicSiteKey(publicKey, requestOrigin) {
    if (!publicKey || typeof publicKey !== 'string') {
        return null;
    }
    const site = await db_1.prisma.tenantSite.findUnique({
        where: { publicKey, enabled: true },
        include: { tenant: true },
    });
    if (!site) {
        return null;
    }
    // TENANT STATUS SAFEGUARD: Reject public site requests for SUSPENDED or CANCELLED tenants
    if (site.tenant.status !== 'ACTIVE') {
        console.warn(`[PublicAPI] Rejected site key resolution for tenant "${site.tenant.name}" (${site.tenant.id}) because status is "${site.tenant.status}"`);
        return null;
    }
    const allowedOrigins = Array.isArray(site.allowedOrigins) ? site.allowedOrigins : [];
    // Optional Origin validation if requestOrigin is provided and allowedOrigins is configured
    if (requestOrigin && allowedOrigins.length > 0) {
        const isAllowed = allowedOrigins.some((origin) => {
            if (origin === '*' || origin === requestOrigin)
                return true;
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
