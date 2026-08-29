import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedForTenant } from '@/lib/auth';
import { getContactById } from '@/lib/services/contacts';

export async function GET(
  req: NextRequest,
  { params }: { params: { tenantId: string; contactId: string } }
) {
  const { tenantId, contactId } = params;

  const isAuth = await isAuthorizedForTenant(tenantId);
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized for this tenant' }, { status: 403 });
  }

  const contact = await getContactById(tenantId, contactId);

  if (!contact) {
    return NextResponse.json({ error: 'Contact not found' }, { status: 404 });
  }

  return NextResponse.json({ contact });
}
