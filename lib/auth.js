import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { twoFactor } from "better-auth/plugins";
import { getMongoClient } from "@/lib/mongodb";

async function sendAccountEmail({ to, subject, text }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) throw new Error("Account email delivery is not configured.");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, text }),
  });

  if (!response.ok) throw new Error("Account email delivery failed.");
}

let authInstance;

export function getAuth() {
  if (authInstance) return authInstance;
  if (!process.env.BETTER_AUTH_SECRET) throw new Error("BETTER_AUTH_SECRET is not configured.");

  const client = getMongoClient();
  const baseURL = process.env.BETTER_AUTH_URL || process.env.SITE_URL || "http://localhost:3000";
  authInstance = betterAuth({
    appName: "Rohan Portfolio",
    baseURL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: mongodbAdapter(client.db("rohan_portfolio"), { client }),
    trustedOrigins: [baseURL],
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        await sendAccountEmail({
          to: user.email,
          subject: "Reset your Rohan Portfolio password",
          text: `Use this link to reset your password. It expires in one hour.\n\n${url}`,
        });
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: false,
      expiresIn: 60 * 60,
      sendVerificationEmail: async ({ user, url }) => {
        await sendAccountEmail({
          to: user.email,
          subject: "Verify your Rohan Portfolio account",
          text: `Verify your email address to activate your account. This link expires in one hour.\n\n${url}`,
        });
      },
    },
    session: { expiresIn: 60 * 60 * 24 * 30, updateAge: 60 * 60 * 24 },
    rateLimit: {
      enabled: true,
      storage: "database",
      customRules: {
        "/sign-up/email": { window: 60 * 60, max: 5 },
        "/send-verification-email": { window: 60 * 60, max: 3 },
        "/request-password-reset": { window: 60 * 60, max: 3 },
        "/sign-in/email": { window: 5 * 60, max: 8 },
        "/two-factor/verify-totp": { window: 5 * 60, max: 8 },
      },
    },
    plugins: [twoFactor({ issuer: "Rohan Portfolio" })],
  });

  return authInstance;
}

export async function getCommunityWriter(headers) {
  const session = await getAuth().api.getSession({ headers });
  if (!session) return { error: "Sign in to post or reply.", status: 401 };
  if (!session.user.emailVerified) return { error: "Verify your email before joining conversations.", status: 403 };
  if (!session.user.twoFactorEnabled) return { error: "Set up authenticator MFA before joining conversations.", status: 403 };
  return { user: session.user };
}