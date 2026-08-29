import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedForTenant } from '@/lib/auth';
import { getCustomFieldDefinitions, upsertCustomFieldDefinition, saveCustomFieldValue } from '@/lib/services/custom-fields';
import { CustomFieldEntityType } from '@prisma/client';

export async function GET(
  req: NextRequest,
  { params }: { params: { tenantId: string } }
) {
  const { tenantId } = params;

  const isAuth = await isAuthorizedForTenant(tenantId);
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized for this tenant' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const entityType = searchParams.get('entityType') as CustomFieldEntityType | undefined;

  const definitions = await getCustomFieldDefinitions(tenantId, entityType);
  return NextResponse.json({ definitions });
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
    const { action } = body;

    if (action === 'save_value') {
      const { definitionId, entityType, entityId, value } = body;
      const saved = await saveCustomFieldValue(tenantId, definitionId, entityType, entityId, value);
      return NextResponse.json({ success: true, customValue: saved });
    } else {
      const { id, entityType, key, label, fieldType, required, options, position } = body;
      const def = await upsertCustomFieldDefinition(tenantId, {
        id,
        entityType,
        key,
        label,
        fieldType,
        required,
        options,
        position,
      });
      return NextResponse.json({ success: true, definition: def });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Custom field operation failed' }, { status: 400 });
  }
}
