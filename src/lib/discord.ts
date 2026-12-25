export async function syncDiscordRole(discordId: string, role: "ADMIN" | "PLAYER") {
  const botToken = process.env.DISCORD_BOT_TOKEN;
  const guildId = process.env.DISCORD_GUILD_ID;
  const adminRoleId = process.env.DISCORD_ADMIN_ROLE_ID;
  const playerRoleId = process.env.DISCORD_PLAYER_ROLE_ID;
  if (!botToken || !guildId || !adminRoleId || !playerRoleId) return;

  const base = `https://discord.com/api/guilds/${guildId}/members/${discordId}/roles`;
  const headers = { Authorization: `Bot ${botToken}` };
  try {
    await Promise.all([
      fetch(`${base}/${adminRoleId}`, { method: "DELETE", headers, signal: AbortSignal.timeout(5000) }),
      fetch(`${base}/${playerRoleId}`, { method: "DELETE", headers, signal: AbortSignal.timeout(5000) }),
    ]);
    const targetRoleId = role === "ADMIN" ? adminRoleId : playerRoleId;
    await fetch(`${base}/${targetRoleId}`, { method: "PUT", headers, signal: AbortSignal.timeout(5000) });
  } catch (error) {
    console.error("Discord role sync failed", error);
  }
}

export async function removeDiscordRoles(discordId: string) {
  const botToken = process.env.DISCORD_BOT_TOKEN;
  const guildId = process.env.DISCORD_GUILD_ID;
  const adminRoleId = process.env.DISCORD_ADMIN_ROLE_ID;
  const playerRoleId = process.env.DISCORD_PLAYER_ROLE_ID;
  if (!botToken || !guildId || !adminRoleId || !playerRoleId) return;

  const base = `https://discord.com/api/guilds/${guildId}/members/${discordId}/roles`;
  const headers = { Authorization: `Bot ${botToken}` };
  const results = await Promise.all([
    fetch(`${base}/${adminRoleId}`, { method: "DELETE", headers, signal: AbortSignal.timeout(5000) }),
    fetch(`${base}/${playerRoleId}`, { method: "DELETE", headers, signal: AbortSignal.timeout(5000) }),
  ]).catch((error) => {
    console.error("Discord role removal failed", error);
    return [];
  });
  for (const response of results) {
    if (!response.ok && response.status !== 404) console.error("Discord role removal failed", response.status);
  }
}

export async function sendDiscordWebhook(title: string, description: string, fields: Array<{ name: string; value: string; inline?: boolean }> = []) {
  const url = process.env.DISCORD_WEBHOOK_URL;
  if (!url) return;

  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        embeds: [{
          title,
          description,
          color: 0xf6c453,
          fields,
          timestamp: new Date().toISOString(),
        }],
      }),
      signal: AbortSignal.timeout(5000),
    });
  } catch (error) {
    console.error("Discord webhook failed", error);
  }
}
