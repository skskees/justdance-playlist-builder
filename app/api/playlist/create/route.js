import { google } from "googleapis";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../../lib/auth";

// YouTube's backend is eventually consistent: for a short window after
// playlists.insert returns, the new playlist can still 404 (or 409) on
// playlistItems.insert. The first video is the one racing that window, which
// is why it was the one silently going missing. Retry transient errors.
const RETRYABLE = new Set([404, 409, 429, 500, 502, 503, 504]);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function insertWithRetry(youtube, playlistId, videoId, attempts = 4) {
  let lastErr;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      await youtube.playlistItems.insert({
        part: ["snippet"],
        requestBody: {
          snippet: {
            playlistId,
            resourceId: { kind: "youtube#video", videoId },
          },
        },
      });
      return { videoId, status: "added" };
    } catch (err) {
      lastErr = err;
      const code = err?.code ?? err?.status;
      if (!RETRYABLE.has(code) || attempt === attempts - 1) break;
      await sleep(250 * 2 ** attempt); // 250ms, 500ms, 1s
    }
  }
  return { videoId, status: "failed", error: lastErr?.message };
}

// POST body: { title: string, description?: string, videoIds: string[] }
export async function POST(request) {
  const session = await getServerSession(authOptions);

  if (!session?.accessToken) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }

  // The token refresh failed (e.g. expired/revoked refresh token). Tell the
  // user to re-authenticate rather than sending a dead token to YouTube.
  if (session.error) {
    return Response.json(
      { error: "Your Google session expired. Please sign out and sign in again." },
      { status: 401 }
    );
  }

  const { title, description, videoIds } = await request.json();

  if (!title || !Array.isArray(videoIds) || videoIds.length === 0) {
    return Response.json(
      { error: "title and a non-empty videoIds array are required" },
      { status: 400 }
    );
  }

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({ access_token: session.accessToken });
  const youtube = google.youtube({ version: "v3", auth: oauth2Client });

  try {
    // 1. Create the playlist itself
    const playlistRes = await youtube.playlists.insert({
      part: ["snippet", "status"],
      requestBody: {
        snippet: {
          title,
          description: description || "Built with The Dance Playlist Builder",
        },
        status: { privacyStatus: "unlisted" },
      },
    });

    const playlistId = playlistRes.data.id;

    // 2. Add each video, sequentially so playlist order matches the tray.
    // YouTube API only allows one insert per call, and has a per-call quota
    // cost of 50 units, so for long playlists this can add up against your
    // daily quota (10,000 units/day default) — worth showing the user a
    // progress indicator for big playlists. Retries cost quota too.
    const results = [];
    for (const videoId of videoIds) {
      results.push(await insertWithRetry(youtube, playlistId, videoId));
    }

    const failed = results.filter((r) => r.status === "failed");

    return Response.json({
      playlistId,
      playlistUrl: `https://www.youtube.com/playlist?list=${playlistId}`,
      added: results.length - failed.length,
      failed: failed.map((r) => r.videoId),
      results,
    });
  } catch (err) {
    console.error(err);
    // A 401 here means YouTube rejected the token — surface a re-auth hint.
    if (err?.code === 401 || err?.status === 401) {
      return Response.json(
        { error: "Your Google session expired. Please sign out and sign in again." },
        { status: 401 }
      );
    }
    return Response.json({ error: err.message }, { status: 500 });
  }
}
