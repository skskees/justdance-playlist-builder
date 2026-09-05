import songs from "../../data/songs.json";
import collections from "../../data/collections.json";
import HomeClient from "../../components/HomeClient";

export const metadata = {
  title: "Playlist Builder | The Dance Playlist Builder",
  description: "Browse the Just Dance catalog and build a YouTube playlist.",
};

// Grouping into rows now lives in lib/views.js (the view registry) and runs
// client-side, so the server page just hands the raw data to HomeClient.
export default function BuilderPage() {
  return <HomeClient allSongs={songs} collections={collections} />;
}
