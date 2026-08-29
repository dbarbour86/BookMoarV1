import { prisma } from '../db';
import { FEATURE_REGISTRY, type FeatureKey } from './registry';

/**
 * Backend Feature Availability Guard
 * MUST be enforced on API endpoints server-side.
 */
export async function isFeatureEnabled(tenantId: string, featureKey: FeatureKey): Promise<boolean> {
  if (!tenantId || !featureKey) return false;

  const featureRecord = await prisma.tenantFeature.findUnique({
    where: {
      tenantId_featureKey: {
        tenantId,
        featureKey,
      },
    },
  });

  if (featureRecord) {
    return featureRecord.enabled;
  }

  // Fall back to registry default if not explicitly saved in DB
  const defaultDef = FEATURE_REGISTRY[featureKey];
  return defaultDef ? defaultDef.defaultEnabled : false;
}

export async function getTenantFeatures(tenantId: string) {
  const dbFeatures = await prisma.tenantFeature.findMany({
    where: { tenantId },
  });

  const featureMap = new Map(dbFeatures.map((f) => [f.featureKey, f]));

  return Object.values(FEATURE_REGISTRY).map((def) => {
    const dbRecord = featureMap.get(def.key);
    return {
      ...def,
      enabled: dbRecord ? dbRecord.enabled : def.defaultEnabled,
      settings: dbRecord ? dbRecord.settings : {},
      updatedAt: dbRecord ? dbRecord.updatedAt : null,
    };
  });
}

export async function toggleTenantFeature(
  tenantId: string,
  featureKey: FeatureKey,
  enabled: boolean,
  settings: Record<string, any> = {}
) {
  return prisma.tenantFeature.upsert({
    where: {
      tenantId_featureKey: {
        tenantId,
        featureKey,
      },
    },
    update: {
      enabled,
      settings: settings as any,
    },
    create: {
      tenantId,
      featureKey,
      enabled,
      settings: settings as any,
    },
  });
}
