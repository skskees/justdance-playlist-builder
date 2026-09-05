"use client";

import { useState } from "react";

export default function PlaylistTray({ playlist, onRemove, onClear, isSignedIn }) {
  const [name, setName] = useState("My Just Dance Playlist");
  const [status, setStatus] = useState(null); // { loading, error, url, missing }

  if (playlist.length === 0) return null;

  // Empty the tray AND reset creation status, so the user can immediately
  // build and create a fresh playlist (available before or after creating).
  function handleClear() {
    onClear();
    setStatus(null);
  }

  async function createPlaylist() {
    setStatus({ loading: true });
    try {
      const res = await fetch("/api/playlist/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: name,
          videoIds: playlist.map((s) => s.youtubeId),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        // Some failures come with a next step the user can actually take,
        // which a thrown Error would drop on the floor.
        setStatus({
          loading: false,
          error: data.error || "Failed to create playlist",
          action: data.action,
        });
        return;
      }
      // The playlist can be created while individual videos still fail to be
      // added. Name the songs that didn't make it instead of reporting success.
      const missing = (data.failed || [])
        .map((id) => playlist.find((s) => s.youtubeId === id)?.title || id)
        .filter(Boolean);
      setStatus({ loading: false, url: data.playlistUrl, missing });
    } catch (err) {
      setStatus({ loading: false, error: err.message });
    }
  }

  return (
    <div className="tray">
      <div className="tray-list">
        {playlist.map((song) => (
          <span key={song.id} className="tray-item">
            {song.title}
            <button onClick={() => onRemove(song.id)}>x</button>
          </span>
        ))}
      </div>
      <input value={name} onChange={(e) => setName(e.target.value)} />
      <button
        disabled={!isSignedIn || status?.loading}
        onClick={createPlaylist}
        title={!isSignedIn ? "Sign in with Google first" : ""}
      >
        {status?.loading ? "Creating..." : `Create playlist (${playlist.length})`}
      </button>
      {/* Clear is available any time there are songs — before creating, and
          after (so the user can start a fresh playlist). Disabled mid-create. */}
      <button
        className="tray-clear"
        onClick={handleClear}
        disabled={status?.loading}
      >
        Clear playlist
      </button>
      {status?.url && (
        <a href={status.url} target="_blank" rel="noreferrer">
          Open on YouTube
        </a>
      )}
      {status?.missing?.length > 0 && (
        <span className="error">
          Couldn&apos;t add: {status.missing.join(", ")}
        </span>
      )}
      {status?.error && <span className="error">{status.error}</span>}
      {status?.action && (
        <a href={status.action.url} target="_blank" rel="noreferrer">
          {status.action.label}
        </a>
      )}
    </div>
  );
}
