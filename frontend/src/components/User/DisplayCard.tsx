import Link from "next/link";
import type { Data } from "@/api";
import Artwork from "@/components/Artwork";

export default function DisplayCard({ content, href }: { content: Data; href: string }) {
	const { genre, mood, artists, playlist, tracks } = content;
	return (
		<Link href={href} className="group flex items-center gap-5 border-b border-line py-5 last:border-b-0 sm:gap-8">
			<div className="w-20 shrink-0 shadow-sm transition-transform group-hover:-rotate-3 sm:w-32"><Artwork name={genre} /></div>
			<div className="text-sm leading-relaxed text-muted">
				<h2 className="display mb-3 text-3xl text-ink group-hover:text-vermilion sm:text-4xl">{genre} ↗</h2>
				<p>{mood}</p>
				<p>{artists.map((artist) => artist.name).join(", ")}</p>
				<p>{playlist.name} · {tracks.length} songs</p>
			</div>
		</Link>
	);
}
