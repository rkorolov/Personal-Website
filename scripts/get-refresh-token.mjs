#!/usr/bin/env node
// One-time helper: log in to Spotify or Strava and print a refresh token for .env.local.
//
//   node scripts/get-refresh-token.mjs spotify
//   node scripts/get-refresh-token.mjs strava
//
// Reads <SERVICE>_CLIENT_ID and <SERVICE>_CLIENT_SECRET from .env.local (see README → integrations).

import http from "node:http";
import fs from "node:fs";
import crypto from "node:crypto";

const service = process.argv[2];
const PORT = 8888;
const REDIRECT = `http://127.0.0.1:${PORT}/callback`;

const env = {};
if (fs.existsSync(".env.local")) {
  for (const line of fs.readFileSync(".env.local", "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const config = {
  spotify: {
    authorize: (id, state) =>
      `https://accounts.spotify.com/authorize?${new URLSearchParams({
        client_id: id,
        response_type: "code",
        redirect_uri: REDIRECT,
        scope: "user-read-currently-playing user-read-recently-played",
        state,
      })}`,
    exchange: async (id, secret, code) => {
      const res = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: REDIRECT }),
      });
      return res.json();
    },
  },
  strava: {
    authorize: (id, state) =>
      `https://www.strava.com/oauth/authorize?${new URLSearchParams({
        client_id: id,
        response_type: "code",
        redirect_uri: REDIRECT,
        approval_prompt: "force",
        scope: "read,activity:read", // public + followers activities only; never "Only You" ones
        state,
      })}`,
    exchange: async (id, secret, code) => {
      const res = await fetch("https://www.strava.com/oauth/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ client_id: id, client_secret: secret, code, grant_type: "authorization_code" }),
      });
      return res.json();
    },
  },
}[service];

if (!config) {
  console.error("usage: node scripts/get-refresh-token.mjs spotify|strava");
  process.exit(1);
}

const PREFIX = service.toUpperCase();
const id = env[`${PREFIX}_CLIENT_ID`];
const secret = env[`${PREFIX}_CLIENT_SECRET`];
if (!id || !secret) {
  console.error(`Add ${PREFIX}_CLIENT_ID and ${PREFIX}_CLIENT_SECRET to .env.local first.`);
  process.exit(1);
}

const state = crypto.randomBytes(12).toString("hex");
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, REDIRECT);
  if (url.pathname !== "/callback") return res.writeHead(404).end();
  if (url.searchParams.get("state") !== state || !url.searchParams.get("code")) {
    res.writeHead(400).end("Login failed or was cancelled. Check the terminal.");
    console.error("Callback error:", url.searchParams.get("error") ?? "state mismatch");
    return server.close();
  }
  const data = await config.exchange(id, secret, url.searchParams.get("code"));
  if (!data.refresh_token) {
    res.writeHead(500).end("Token exchange failed. Check the terminal.");
    console.error(data);
    return server.close();
  }
  res.writeHead(200, { "Content-Type": "text/plain" }).end("All set! You can close this tab and go back to the terminal.");
  console.log(`\nAdd this line to .env.local (and to your Vercel project's environment variables):\n\n${PREFIX}_REFRESH_TOKEN=${data.refresh_token}\n`);
  server.close();
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Open this link in your browser and approve access:\n\n${config.authorize(id, state)}\n`);
});
