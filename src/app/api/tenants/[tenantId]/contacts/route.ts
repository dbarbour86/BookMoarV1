import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedForTenant } from '@/lib/auth';
import { listContacts, createOrUpdateContact } from '@/lib/services/contacts';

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
  const search = searchParams.get('search') || undefined;
  const source = searchParams.get('source') || undefined;
  const tag = searchParams.get('tag') || undefined;
  const includeArchived = searchParams.get('includeArchived') === 'true';
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '50');

  const result = await listContacts(tenantId, {
    search,
    source,
    tag,
    includeArchived,
    page,
    limit,
  });

  return NextResponse.json(result);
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
    const { firstName, lastName, email, phone, source, tags } = body;

    if (!firstName && !email && !phone) {
      return NextResponse.json({ error: 'firstName, email, or phone is required' }, { status: 400 });
    }

    const contact = await createOrUpdateContact(tenantId, {
      firstName: firstName || 'New Lead',
      lastName,
      email,
      phone,
      source,
      tags,
    });

    return NextResponse.json({ success: true, contact });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create contact' }, { status: 500 });
  }
}
