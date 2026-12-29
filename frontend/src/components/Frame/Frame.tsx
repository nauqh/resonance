import { appleMusic, type Track } from "@/api";
import Artwork from "@/components/Artwork";

export default function Frame({ tracks }: { tracks: Track[] }) {
	return (
		<ol className="grid gap-x-8 md:grid-cols-2 xl:grid-cols-3">
			{tracks.map(({ name, artist, duration }, i) => (
				<li key={`${name}-${i}`} className="min-w-0 border-b border-line">
					<a className="group flex h-full items-center gap-4 py-4 hover:text-vermilion" href={appleMusic(`${name} ${artist}`)} target="_blank" rel="noreferrer">
						<span className="w-16 shrink-0 overflow-hidden rounded-sm shadow-sm transition-transform group-hover:-rotate-6"><Artwork name={name} /></span>
						<span className="flex-1 text-sm text-muted">
							<span className="mb-0.5 block text-base leading-tight font-semibold text-ink group-hover:text-vermilion">{name}</span>
							{artist}
						</span>
						<span className="font-mono text-xs text-muted">{duration}</span>
						<span aria-hidden="true">↗</span>
					</a>
				</li>
			))}
		</ol>
	);
}
