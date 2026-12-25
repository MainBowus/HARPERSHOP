import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSession, getUser } from "@/lib/session";
import { syncDiscordRole } from "@/lib/discord";

function appUrl(req: Request) {
  return process.env.APP_URL ? new URL(process.env.APP_URL) : new URL(req.url);
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const returnedState = url.searchParams.get("state");
  const cookieStore = await cookies();
  const savedState = cookieStore.get("discord_oauth_state")?.value;
  cookieStore.delete("discord_oauth_state");

  if (!code || !returnedState || !savedState || returnedState !== savedState) {
    return NextResponse.redirect(new URL("/login?discord=invalid", req.url));
  }

  const clientId = process.env.DISCORD_CLIENT_ID;
  const clientSecret = process.env.DISCORD_CLIENT_SECRET;
  const redirectUri = process.env.DISCORD_REDIRECT_URI;
  if (!clientId || !clientSecret || !redirectUri) {
    return NextResponse.redirect(new URL("/login?discord=config", req.url));
  }

  let tokenResponse: Response;
  try {
    tokenResponse = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
      }),
    });
  } catch {
    return NextResponse.redirect(new URL("/login?discord=failed", req.url));
  }

  if (!tokenResponse.ok) return NextResponse.redirect(new URL("/login?discord=failed", req.url));
  const token = await tokenResponse.json() as { access_token?: string };
  if (!token.access_token) return NextResponse.redirect(new URL("/login?discord=failed", req.url));

  const identityResponse = await fetch("https://discord.com/api/users/@me", {
    headers: { Authorization: `Bearer ${token.access_token}` },
  });
  if (!identityResponse.ok) return NextResponse.redirect(new URL("/login?discord=failed", req.url));
  const identity = await identityResponse.json() as { id?: string; username?: string; email?: string; verified?: boolean };
  if (!identity.id || !identity.username) return NextResponse.redirect(new URL("/login?discord=failed", req.url));

  const base = appUrl(req);
  const current = await getUser();
  if (current) {
    try {
      await db.user.update({
        where: { id: current.id },
        data: { discordId: identity.id, discordUsername: identity.username },
      });
    } catch (error) {
      if ((error as { code?: string }).code === "P2002") {
        return NextResponse.redirect(new URL("/dashboard/profile?discord=used", base));
      }
      return NextResponse.redirect(new URL("/dashboard/profile?discord=failed", base));
    }
    await syncDiscordRole(identity.id, current.role);
    return NextResponse.redirect(new URL("/dashboard/profile?discord=linked", base));
  }

  const linked = await db.user.findUnique({ where: { discordId: identity.id } });
  if (linked) {
    await createSession(linked.id);
    await syncDiscordRole(identity.id, linked.role);
    return NextResponse.redirect(new URL("/dashboard", base));
  }

  if (identity.verified && identity.email) {
    const byEmail = await db.user.findUnique({ where: { email: identity.email.toLowerCase() } });
    if (byEmail) {
      await db.user.update({
        where: { id: byEmail.id },
        data: { discordId: identity.id, discordUsername: identity.username, emailVerified: true },
      });
      await createSession(byEmail.id);
      await syncDiscordRole(identity.id, byEmail.role);
      return NextResponse.redirect(new URL("/dashboard", base));
    }
  }

  return NextResponse.redirect(new URL("/login?discord=link_required", base));
}
