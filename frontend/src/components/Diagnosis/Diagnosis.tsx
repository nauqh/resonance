"use client";

import { useState, type ReactNode } from "react";
import type { Data } from "@/api";
import Artist from "@/components/Artist/Artist";
import Frame from "@/components/Frame/Frame";
import Playlist from "@/components/Playlist/Playlist";
import Typewriter from "@/components/Typewriter/Typewriter";
import Artwork from "@/components/Artwork";
import Chart from "./Chart";

export default function Diagnosis({ data, children }: { data: Data; children: ReactNode }) {
	const { genre, color, mood, characteristics, artists, tracks, playlist, vitals, years } = data;
	const [complete, setComplete] = useState(false);

	return (
		<main className="shell animate-appear pt-8 pb-14 lg:pt-14">
			<section className="grid items-center gap-10 pb-12 lg:grid-cols-2 lg:gap-20 lg:pb-16">
				<div>
					<div className="mb-4 flex items-center gap-4">
						<p className="label text-vermilion">Diagnosis</p>
						{!complete && <button type="button" className="text-link text-xs text-muted" onClick={() => setComplete(true)}>Skip typing</button>}
					</div>
					<h1 className="display text-[clamp(3.75rem,7vw,7rem)] text-balance">{genre}</h1>
					<p className="mt-4 flex items-center gap-2.5 text-lg italic capitalize">
						<span className="size-3 rounded-full" style={{ backgroundColor: color }} />
						{mood.replaceAll(" - ", " · ")}
					</p>
					{data.symptoms && data.symptoms.length > 0 && (
						<p className="mt-3 text-sm text-muted">On repeat: {data.symptoms.map((song) => song.name).join(", ")}</p>
					)}
					<p className="mt-6 max-w-prose leading-relaxed whitespace-pre-line text-muted lg:text-lg">
						<Typewriter text={characteristics.join("\n\n")} delay={15} skip={complete} onComplete={() => setComplete(true)} />
					</p>
				</div>
				{years && vitals ? <Chart years={years} vitals={vitals} /> : (
					<div className="relative mx-auto aspect-[1.35] w-full max-w-md" aria-hidden="true">
						<div className="absolute top-[2%] right-0 aspect-square w-[71%] rounded-full bg-[repeating-radial-gradient(#101010_0_1px,#343434_1px_2px)] shadow-xl">
							<div className="absolute inset-[33%] rounded-full" style={{ backgroundColor: color }} />
						</div>
						<div className="absolute w-[74%] -rotate-3 overflow-hidden rounded-xs shadow-lg">
							<Artwork name={genre} />
							<span className="absolute right-4 bottom-4 bg-paper px-2 py-1 font-mono text-xs tracking-wider">MUSICOTHERAPY / LP</span>
						</div>
					</div>
				)}
			</section>
			<section className="border-t border-line py-10">
				<div className="mb-7 flex flex-wrap items-baseline justify-between gap-3">
					<h2 className="display text-5xl sm:text-6xl">Your <em className="text-vermilion">prescription</em></h2>
					<p className="text-sm text-muted">Select a song to find it on Apple Music ↗</p>
				</div>
				<Frame tracks={tracks} />
				<Playlist playlist={playlist} />
			</section>
			{artists.length > 0 && (
				<section className="border-t border-line py-10">
					<h2 className="display mb-7 text-5xl sm:text-6xl">The specialists</h2>
					<div className="grid gap-8 lg:grid-cols-2">
						{artists.map((artist) => <Artist key={artist.name} {...artist} />)}
					</div>
				</section>
			)}
			{children}
		</main>
	);
}
