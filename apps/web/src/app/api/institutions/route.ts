import { NextRequest, NextResponse } from 'next/server';
import { CreateOrganizationSchema } from '@codeorbit/shared';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';
import {
  createOrganization,
  listOrganizationsForUser,
} from '@/lib/institutions/organizationService';

export async function GET(req: NextRequest) {
  try {
    const user = requireAuthenticatedUser(req);
    const organizations = listOrganizationsForUser(user.id);
    return NextResponse.json({ organizations });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = requireAuthenticatedUser(req);
    const body = await req.json().catch(() => ({}));
    const parsed = CreateOrganizationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid organization details.', issues: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const organization = createOrganization(user.id, parsed.data);
    return NextResponse.json({ organization }, { status: 201 });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
