import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedForTenant } from '@/lib/auth';
import { getTenantFeatures, toggleTenantFeature } from '@/lib/features/service';
import { FeatureKey } from '@/lib/features/registry';

export async function GET(
  req: NextRequest,
  { params }: { params: { tenantId: string } }
) {
  const { tenantId } = params;

  const isAuth = await isAuthorizedForTenant(tenantId);
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized for this tenant' }, { status: 403 });
  }

  const features = await getTenantFeatures(tenantId);
  return NextResponse.json({ tenantId, features });
}

export async function POST(
  req: NextRequest,
  { params }: { params: { tenantId: string } }
) {
  const { tenantId } = params;

  const isAuth = await isAuthorizedForTenant(tenantId);
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized for this tenant' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { featureKey, enabled, settings } = body;

    if (!featureKey || typeof enabled !== 'boolean') {
      return NextResponse.json({ error: 'Invalid input parameters' }, { status: 400 });
    }

    const updated = await toggleTenantFeature(tenantId, featureKey as FeatureKey, enabled, settings || {});

    return NextResponse.json({
      success: true,
      tenantId,
      feature: updated,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
