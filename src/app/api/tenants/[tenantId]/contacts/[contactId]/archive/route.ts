import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedForTenant } from '@/lib/auth';
import { archiveContact, restoreContact } from '@/lib/services/contacts';

export async function POST(
  req: NextRequest,
  { params }: { params: { tenantId: string; contactId: string } }
) {
  const { tenantId, contactId } = params;

  const isAuth = await isAuthorizedForTenant(tenantId);
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized for this tenant' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { action } = body; // 'archive' or 'restore'

    let result;
    if (action === 'restore') {
      result = await restoreContact(tenantId, contactId);
    } else {
      result = await archiveContact(tenantId, contactId);
    }

    return NextResponse.json({ success: true, contact: result });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to archive/restore contact' }, { status: 500 });
  }
}
