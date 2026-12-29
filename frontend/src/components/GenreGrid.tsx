import Link from "next/link";
import { toSlug } from "@/api";

export const genres = [
	"Pop Punk", "Korean Soft Indie", "R&B", "Lo-fi", "Rap Hip-hop", "Disney Soundtracks",
	"EDM", "Mandopop", "Classical", "Reggaeton", "Pop Ballad",
];

export default function GenreGrid({ onSelect }: { onSelect: () => void }) {
	return (
		<div className="flex flex-wrap gap-2">
			{genres.map((genre) => (
				<Link key={genre} href={`/diagnose/${toSlug(genre)}`} onClick={onSelect} className="button-alter">
					{genre}
				</Link>
			))}
		</div>
	);
}
