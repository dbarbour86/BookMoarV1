import { NextAuthOptions, getServerSession } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';
import { GlobalRole } from '@prisma/client';

export const authOptions: NextAuthOptions = {
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/login',
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'admin@bookmoar.com' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email.toLowerCase() },
          include: {
            tenantUsers: {
              include: {
                tenant: true,
              },
            },
          },
        });

        if (!user || !user.passwordHash) {
          return null;
        }

        const isValidPassword = await bcrypt.compare(credentials.password, user.passwordHash);

        if (!isValidPassword) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          globalRole: user.globalRole,
          tenants: user.tenantUsers.map((tu) => ({
            tenantId: tu.tenantId,
            tenantName: tu.tenant.name,
            tenantSlug: tu.tenant.slug,
            tenantStatus: tu.tenant.status,
            role: tu.role,
          })),
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.globalRole = (user as any).globalRole;
        token.tenants = (user as any).tenants;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).globalRole = token.globalRole;
        (session.user as any).tenants = token.tenants;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET || 'bookmoar_phase1_super_secret_session_key_2026',
};

// Password Helper Functions (Application Level Hashing)
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Server-Side Authorization Helpers
export async function getAuthSession() {
  return getServerSession(authOptions);
}

export async function isMasterAdmin(): Promise<boolean> {
  const session = await getAuthSession();
  if (!session?.user) return false;
  return (session.user as any).globalRole === GlobalRole.MASTER_ADMIN;
}

export async function isAuthorizedForTenant(tenantId: string): Promise<boolean> {
  const session = await getAuthSession();
  if (!session?.user) return false;

  const isMaster = (session.user as any).globalRole === GlobalRole.MASTER_ADMIN;

  // Check tenant status in database
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: { status: true },
  });

  if (!tenant) return false;

  // MASTER_ADMIN can access all tenants regardless of status (for administrative/support purposes)
  if (isMaster) {
    return true;
  }

  // SUSPENDED or CANCELLED tenant access is rejected for normal tenant users
  if (tenant.status !== 'ACTIVE') {
    return false;
  }

  // Check if user belongs to this tenant
  const userTenants = (session.user as any).tenants || [];
  return userTenants.some((t: any) => t.tenantId === tenantId);
}
