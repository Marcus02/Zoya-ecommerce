import { createHash, randomBytes } from "crypto";
import type { AuthProvider } from "@/models/User";

export type OAuthProvider = Extract<AuthProvider, "google" | "github">;

export type OAuthState = {
  provider: OAuthProvider;
  next: string;
  nonce: string;
};

function appUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

export function getOAuthConfig(provider: OAuthProvider) {
  if (provider === "google") {
    const clientId = process.env.GOOGLE_CLIENT_ID || "";
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET || "";
    return {
      clientId,
      clientSecret,
      authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
      tokenUrl: "https://oauth2.googleapis.com/token",
      userInfoUrl: "https://www.googleapis.com/oauth2/v3/userinfo",
      scope: "openid email profile",
      callbackUrl: `${appUrl()}/api/auth/oauth/google/callback`,
      configured: Boolean(clientId && clientSecret),
    };
  }

  const clientId = process.env.GITHUB_CLIENT_ID || "";
  const clientSecret = process.env.GITHUB_CLIENT_SECRET || "";
  return {
    clientId,
    clientSecret,
    authorizeUrl: "https://github.com/login/oauth/authorize",
    tokenUrl: "https://github.com/login/oauth/access_token",
    userInfoUrl: "https://api.github.com/user",
    scope: "read:user user:email",
    callbackUrl: `${appUrl()}/api/auth/oauth/github/callback`,
    configured: Boolean(clientId && clientSecret),
  };
}

export function encodeOAuthState(input: { provider: OAuthProvider; next?: string | null }) {
  const payload: OAuthState = {
    provider: input.provider,
    next: input.next && input.next.startsWith("/") && !input.next.startsWith("//") ? input.next : "/",
    nonce: randomBytes(12).toString("hex"),
  };
  return Buffer.from(JSON.stringify(payload)).toString("base64url");
}

export function decodeOAuthState(raw: string | null): OAuthState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as OAuthState;
    if (!parsed?.provider || !parsed?.next) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function buildAuthorizeUrl(provider: OAuthProvider, state: string) {
  const config = getOAuthConfig(provider);
  const url = new URL(config.authorizeUrl);
  url.searchParams.set("client_id", config.clientId);
  url.searchParams.set("redirect_uri", config.callbackUrl);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", config.scope);
  url.searchParams.set("state", state);
  if (provider === "google") {
    url.searchParams.set("access_type", "online");
    url.searchParams.set("prompt", "select_account");
  }
  return url.toString();
}

export async function exchangeCodeForToken(provider: OAuthProvider, code: string) {
  const config = getOAuthConfig(provider);
  const body = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    code,
    redirect_uri: config.callbackUrl,
    grant_type: "authorization_code",
  });

  const res = await fetch(config.tokenUrl, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  const data = (await res.json()) as {
    access_token?: string;
    error?: string;
    error_description?: string;
  };

  if (!res.ok || !data.access_token) {
    throw new Error(data.error_description || data.error || "OAuth token exchange failed");
  }

  return data.access_token;
}

export async function fetchOAuthProfile(provider: OAuthProvider, accessToken: string) {
  const config = getOAuthConfig(provider);

  if (provider === "google") {
    const res = await fetch(config.userInfoUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = (await res.json()) as {
      sub?: string;
      email?: string;
      name?: string;
      picture?: string;
      error?: string;
    };
    if (!res.ok || !data.sub || !data.email) {
      throw new Error(data.error || "Failed to load Google profile");
    }
    return {
      providerId: data.sub,
      email: data.email.toLowerCase(),
      name: data.name || data.email.split("@")[0],
      avatar: data.picture || "",
    };
  }

  const res = await fetch(config.userInfoUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "Zoya-App",
    },
  });
  const data = (await res.json()) as {
    id?: number;
    login?: string;
    name?: string;
    email?: string | null;
    avatar_url?: string;
    message?: string;
  };
  if (!res.ok || !data.id) {
    throw new Error(data.message || "Failed to load GitHub profile");
  }

  let email = data.email || "";
  if (!email) {
    const emailRes = await fetch("https://api.github.com/user/emails", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "Zoya-App",
      },
    });
    const emails = (await emailRes.json()) as Array<{
      email: string;
      primary?: boolean;
      verified?: boolean;
    }>;
    const preferred =
      emails.find((e) => e.primary && e.verified) ||
      emails.find((e) => e.verified) ||
      emails[0];
    email = preferred?.email || "";
  }

  if (!email) {
    // GitHub private email fallback — still unique per account
    email = `${data.id}+${data.login || "user"}@users.noreply.github.com`;
  }

  return {
    providerId: String(data.id),
    email: email.toLowerCase(),
    name: data.name || data.login || email.split("@")[0],
    avatar: data.avatar_url || "",
  };
}

export function oauthErrorRedirect(message: string) {
  const url = new URL("/login", appUrl());
  url.searchParams.set("error", message);
  return url;
}

export function hashPlaceholderPassword() {
  return createHash("sha256").update(`oauth:${randomBytes(16).toString("hex")}`).digest("hex");
}
