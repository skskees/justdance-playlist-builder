import songs from "../data/songs.json";

// Static landing page. The builder itself lives at /builder — this page just
// explains the tool and points people at it.
export const dynamic = "force-static";

const STEPS = [
  {
    title: "Browse the catalog",
    body: "Dig through the Just Dance song list by artist, genre, game, difficulty, or how much of a sweat you want to work up.",
  },
  {
    title: "Build your set",
    body: "Add songs to your tray in the order you want to dance them. Drop anything that doesn't fit the vibe.",
  },
  {
    title: "Send it to YouTube",
    body: "Sign in with Google and the whole set becomes an unlisted YouTube playlist, ready to cast to the TV.",
  },
];

export default function Home() {
  return (
    <main className="landing">
      <section className="landing-hero">
        <h1 className="landing-title">The Dance Playlist Builder</h1>
        <p className="landing-tagline">
          Turn the Just Dance catalog into a YouTube playlist you can actually
          dance to.
        </p>
        <p className="landing-lede">
          When Just Dance Unlimited shut down in July 2024, it took the
          &ldquo;play anything, in any order&rdquo; experience with it. This is
          a tool to get that back: pick your songs from a catalog of{" "}
          {songs.length.toLocaleString()}, arrange them into a set, and export
          the whole thing to YouTube in one click.
        </p>
        <a href="/builder" className="landing-cta">
          Start building your playlist
        </a>
        <p className="landing-cta-note">
          Free, and no account needed to browse.
        </p>
      </section>

      <section className="landing-section">
        <h2 className="landing-section-title">How it works</h2>
        <ol className="landing-steps">
          {STEPS.map((step, i) => (
            <li key={step.title} className="landing-step">
              <span className="landing-step-num">{i + 1}</span>
              <h3 className="landing-step-title">{step.title}</h3>
              <p className="landing-step-body">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="landing-section landing-closer">
        <h2 className="landing-section-title">Ready to dance?</h2>
        <p className="landing-lede">
          Your playlist is exported as an unlisted YouTube playlist, so it&apos;s
          yours to keep, re-order, and come back to.
        </p>
        <a href="/builder" className="landing-cta">
          Open the playlist builder
        </a>
      </section>

      <p className="landing-disclaimer">
        An independent tool for entertainment and organizational purposes, not
        affiliated with, endorsed by, or sponsored by Ubisoft Entertainment.
        &ldquo;Just Dance&rdquo; and all related titles, characters, and assets
        are trademarks of Ubisoft.
      </p>
    </main>
  );
}
