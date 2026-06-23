import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: {
    signIn: "/pt-BR/login",
  },
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        token.role = (user as { role?: "ADMIN" | "CUSTOMER" }).role ?? "CUSTOMER";
        token.sub = user.id;
      }
      return token;
    },
    session: async ({ session, token }) => {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.role =
          (token.role as "ADMIN" | "CUSTOMER") ?? "CUSTOMER";
      }
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
