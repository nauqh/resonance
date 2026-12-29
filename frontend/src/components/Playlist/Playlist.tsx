import { appleMusic, type Data } from "@/api";
import Frame from "@/components/Frame/Frame";

export default function Playlist({ playlist }: { playlist: Data["playlist"] }) {
	if (!playlist.songs?.length) {
		return <a href={appleMusic(playlist.name)} target="_blank" rel="noreferrer" className="text-link mt-6 inline-block">Find similar playlists on Apple Music ↗</a>;
	}
	return (
		<details className="mt-6">
			<summary className="font-medium hover:text-vermilion">{playlist.name} · {playlist.songs.length} more songs</summary>
			<p className="my-3 text-sm text-muted">{playlist.description}</p>
			<Frame tracks={playlist.songs} />
		</details>
	);
}
