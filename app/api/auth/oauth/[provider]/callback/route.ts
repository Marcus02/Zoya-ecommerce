import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import {
  createSessionToken,
  setSessionCookie,
} from "@/lib/auth";
import { safeNextPath } from "@/lib/safe-next";
import {
  decodeOAuthState,
  exchangeCodeForToken,
  fetchOAuthProfile,
  getOAuthConfig,
  oauthErrorRedirect,
  type OAuthProvider,
} from "@/lib/oauth";
import { User } from "@/models/User";

const PROVIDERS: OAuthProvider[] = ["google", "github"];

export async function GET(
  request: Request,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider: raw } = await context.params;
  const provider = raw as OAuthProvider;
  const url = new URL(request.url);

  if (!PROVIDERS.includes(provider)) {
    return NextResponse.redirect(oauthErrorRedirect("Unsupported sign-in provider."));
  }

  const config = getOAuthConfig(provider);
  if (!config.configured) {
    return NextResponse.redirect(
      oauthErrorRedirect(`${provider} login is not configured yet.`)
    );
  }

  const error = url.searchParams.get("error");
  if (error) {
    return NextResponse.redirect(
      oauthErrorRedirect(url.searchParams.get("error_description") || "Sign-in was cancelled.")
    );
  }

  const code = url.searchParams.get("code");
  const stateParam = url.searchParams.get("state");
  if (!code || !stateParam) {
    return NextResponse.redirect(oauthErrorRedirect("Missing OAuth code or state."));
  }

  const cookieHeader = request.headers.get("cookie") || "";
  const stateCookie = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith("zoya_oauth_state="))
    ?.split("=")
    .slice(1)
    .join("=");

  if (!stateCookie || stateCookie !== stateParam) {
    return NextResponse.redirect(oauthErrorRedirect("Invalid OAuth state. Please try again."));
  }

  const state = decodeOAuthState(stateParam);
  if (!state || state.provider !== provider) {
    return NextResponse.redirect(oauthErrorRedirect("OAuth state mismatch."));
  }

  try {
    const accessToken = await exchangeCodeForToken(provider, code);
    const profile = await fetchOAuthProfile(provider, accessToken);

    await connectDB();

    const providerField = provider === "google" ? "googleId" : "githubId";
    let user =
      (await User.findOne({ [providerField]: profile.providerId })) ||
      (await User.findOne({ email: profile.email }));

    if (user) {
      if (!user.isActive) {
        return NextResponse.redirect(oauthErrorRedirect("This account is disabled."));
      }
      if (user.role !== "user") {
        return NextResponse.redirect(
          oauthErrorRedirect("Social login is for customer accounts only.")
        );
      }
      user.name = user.name || profile.name;
      user.avatar = profile.avatar || user.avatar;
      user.authProvider = provider;
      user[providerField] = profile.providerId;
      await user.save();
    } else {
      user = await User.create({
        name: profile.name,
        email: profile.email,
        role: "user",
        authProvider: provider,
        avatar: profile.avatar,
        [providerField]: profile.providerId,
        isActive: true,
      });
    }

    const token = await createSessionToken({
      sub: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
    });
    await setSessionCookie(token);

    const next = safeNextPath(state.next) || "/";
    const response = NextResponse.redirect(new URL(next, url.origin));
    response.cookies.set("zoya_oauth_state", "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch (err) {
    console.error("oauth callback error", err);
    return NextResponse.redirect(
      oauthErrorRedirect("Social sign-in failed. Please try again.")
    );
  }
}
