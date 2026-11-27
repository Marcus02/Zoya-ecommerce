import { NextResponse } from "next/server";
import {
  buildAuthorizeUrl,
  encodeOAuthState,
  getOAuthConfig,
  type OAuthProvider,
} from "@/lib/oauth";
import { safeNextPath } from "@/lib/safe-next";

const PROVIDERS: OAuthProvider[] = ["google", "github"];

export async function GET(
  request: Request,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider: raw } = await context.params;
  const provider = raw as OAuthProvider;

  if (!PROVIDERS.includes(provider)) {
    return NextResponse.json({ error: "Unsupported provider" }, { status: 400 });
  }

  const config = getOAuthConfig(provider);
  if (!config.configured) {
    const name = provider === "google" ? "GOOGLE_CLIENT_ID/SECRET" : "GITHUB_CLIENT_ID/SECRET";
    return NextResponse.redirect(
      new URL(
        `/login?error=${encodeURIComponent(`${provider} login is not configured. Add ${name} to .env.local.`)}`,
        request.url
      )
    );
  }

  const { searchParams } = new URL(request.url);
  const next = safeNextPath(searchParams.get("next")) || "/";
  const state = encodeOAuthState({ provider, next });
  const authorizeUrl = buildAuthorizeUrl(provider, state);

  const response = NextResponse.redirect(authorizeUrl);
  response.cookies.set("zoya_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
  });
  return response;
}
