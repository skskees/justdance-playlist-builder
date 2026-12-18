import { google } from "googleapis";
import { getGoogleToken } from "../../../../lib/auth";

const YOUTUBE_SCOPE = "https://www.googleapis.com/auth/youtube";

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
  // Read the credentials straight from the encrypted session cookie. They are
  // intentionally absent from the session object, so they never reach the
  // browser.
  const token = await getGoogleToken(request);

  if (!token?.accessToken) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }

  // The token refresh failed (e.g. expired/revoked refresh token). Tell the
  // user to re-authenticate rather than sending a dead token to YouTube.
  if (token.error) {
    return Response.json(
      {
        error:
          "Couldn't refresh your Google sign-in. Please sign out and sign in again.",
      },
      { status: 401 }
    );
  }

  // Google can hand back a token that's perfectly valid but missing the
  // YouTube scope — most often because the scope isn't declared on the Cloud
  // Console's Data Access page. Without this check YouTube just 401s and it
  // looks identical to an expired session.
  if (token.grantedScope && !token.grantedScope.includes(YOUTUBE_SCOPE)) {
    console.error("YouTube scope not granted. Granted:", token.grantedScope);
    return Response.json(
      {
        error:
          "Your Google account didn't grant YouTube access. Sign out, sign in again, and approve the YouTube permission.",
      },
      { status: 403 }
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
  oauth2Client.setCredentials({ access_token: token.accessToken });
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
    // Log the structured reason, not just the message — Google puts the
    // actual cause (insufficientPermissions, quotaExceeded, ...) in here.
    console.error("YouTube playlist creation failed:", {
      code: err?.code ?? err?.status,
      errors: err?.errors,
      message: err?.message,
    });

    const code = err?.code ?? err?.status;
    const reason = err?.errors?.[0]?.reason;

    // The Google account has no YouTube channel. Playlists are owned by a
    // channel, so there's nothing to create one against. Re-authenticating
    // can't fix this — the user has to create a channel first.
    if (reason === "youtubeSignupRequired") {
      return Response.json(
        {
          error:
            "This Google account doesn't have a YouTube channel yet, and playlists need one. Create a channel at youtube.com, then try again.",
          action: { label: "Create a YouTube channel", url: "https://www.youtube.com/create_channel" },
        },
        { status: 403 }
      );
    }

    // YouTube rejected the token itself. Distinct wording from the refresh
    // failure above so the logs and the user agree on which one happened.
    if (code === 401) {
      return Response.json(
        {
          error:
            "YouTube rejected your sign-in. Please sign out and sign in again.",
        },
        { status: 401 }
      );
    }
    // 403 is scope or quota, never expiry — saying "expired" here sent people
    // on a pointless sign-out loop.
    if (code === 403) {
      return Response.json(
        {
          error:
            reason === "quotaExceeded"
              ? "The app's daily YouTube quota is used up. Please try again tomorrow."
              : "YouTube denied the request (missing permission). The app's YouTube access may not be fully approved yet.",
        },
        { status: 403 }
      );
    }
    return Response.json({ error: err.message }, { status: 500 });
  }
}
