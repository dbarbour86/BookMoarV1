import { NextRequest, NextResponse } from 'next/server';
import { resolvePublicSiteKey } from '@/lib/public-api/site-key';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { publicKey } = body;

    if (!publicKey) {
      return NextResponse.json({ error: 'publicKey is required' }, { status: 400 });
    }

    const origin = req.headers.get('origin') || req.headers.get('referer');
    const resolved = await resolvePublicSiteKey(publicKey, origin);

    if (!resolved) {
      return NextResponse.json({ error: 'Invalid or disabled public site key' }, { status: 404 });
    }

    // Return non-sensitive site metadata ONLY (never expose secrets or database tenantId internals to client JS)
    return NextResponse.json({
      success: true,
      site: {
        siteId: resolved.siteId,
        name: resolved.name,
        domain: resolved.domain,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
