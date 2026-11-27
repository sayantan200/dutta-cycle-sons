import type { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { DEMO_ACCOUNTS } from "@/lib/demo-accounts";
import { prisma } from "@/lib/db";
import { upsertUser } from "@/lib/users";

const providers: NextAuthOptions["providers"] = [];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  );
}

if (process.env.ALLOW_DEMO_LOGIN === "true") {
  providers.push(
    Credentials({
      name: "Workshop preview",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = String(credentials?.email || "").toLowerCase().trim();
        const password = String(credentials?.password || "");
        const match = DEMO_ACCOUNTS.find((account) => account.email === email && account.password === password);
        if (!match) return null;
        return { id: match.email, email: match.email, name: match.name };
      },
    }),
  );
}

export const authOptions: NextAuthOptions = {
  providers,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  pages: { signIn: "/signin" },
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;
      await upsertUser({ email: user.email, name: user.name, image: user.image });
      return true;
    },
    async jwt({ token, user }) {
      const email = (user?.email || token.email || "").toLowerCase();
      if (!email) return token;
      token.email = email;
      const dbUser = await prisma.user.findUnique({ where: { email } });
      if (dbUser) {
        token.uid = dbUser.id;
        token.role = dbUser.role;
        token.name = dbUser.name;
        token.picture = dbUser.image;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.uid ?? "";
        session.user.role = token.role ?? "customer";
        session.user.email = token.email;
        session.user.name = token.name;
        session.user.image = token.picture;
      }
      return session;
    },
  },
};

export const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
export const demoEnabled = process.env.ALLOW_DEMO_LOGIN === "true";
