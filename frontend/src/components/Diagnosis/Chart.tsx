import { useState } from "react";
import { traitKeys, traits, type Vitals } from "@/api";

export default function Chart({ years, vitals }: { years: Record<string, number>; vitals: Vitals }) {
	const counts = Object.values(years);
	const peak = Math.max(...counts);
	const [active, setActive] = useState(counts.indexOf(peak));
	const [showVitals, setShowVitals] = useState(false);
	const year = Object.keys(years)[active];
	const matches = counts[active];
	const caption = `${year}: ${matches} ${matches === 1 ? "match" : "matches"}`;

	return (
		<figure className="rounded-2xl border border-line bg-white/30 p-5 sm:p-8">
			<div className="mb-5 flex items-center justify-between gap-2">
				<h2 className="label text-muted">Your chart</h2>
				<div className="flex rounded-full border border-line p-1 text-sm">
					{["Era", "Vitals"].map((label, i) => (
						<button key={label} aria-pressed={showVitals === !!i} onClick={() => setShowVitals(!!i)}
							className="rounded-full px-4 py-1 aria-pressed:bg-ink aria-pressed:text-paper">{label}</button>
					))}
				</div>
			</div>
			{showVitals ? (
				<>
					<div className="grid h-60 content-evenly">
						{traitKeys.map((key) => (
							<div key={key} className="grid grid-cols-[7.6rem_1fr_2rem] items-center gap-2 text-sm">
								{traits[key]}
								<div className="h-1.5 rounded-full bg-ink/10"><div className="h-full rounded-full bg-vermilion" style={{ width: `${vitals[key]}%` }} /></div>
								<span className="text-right font-mono text-xs">{vitals[key]}</span>
							</div>
						))}
					</div>
					<figcaption className="mt-5 text-sm text-muted">Your seven settings compared with the hits on file. The midpoint is 50.</figcaption>
				</>
			) : (
				<>
					<div className="flex h-60 flex-col">
						<div className="flex items-baseline gap-4">
							<strong className="display text-6xl text-vermilion">{year}</strong>
							<span>{matches} {matches === 1 ? "match" : "matches"}</span>
						</div>
						<div className="relative mt-4 flex flex-1 border-b border-line pb-2">
							{counts.map((count, i) => (
								<div aria-hidden="true" key={i} className={`flex flex-1 flex-col-reverse items-center gap-0.5 ${i === active ? "bg-vermilion/10 text-vermilion" : "text-ink/70"}`}>
									{Array.from({ length: count }, (_, n) => (
										<span key={n} className="aspect-square w-[80%] rounded-full bg-current" style={{ maxWidth: `${120 / peak}px` }} />
									))}
								</div>
							))}
							<input type="range" min={0} max={counts.length - 1} value={active} aria-label="Explore chart years" aria-valuetext={caption}
								className="absolute inset-0 h-full w-full cursor-crosshair appearance-none bg-transparent [&::-webkit-slider-thumb]:appearance-none [&::-moz-range-thumb]:opacity-0"
								onChange={(event) => setActive(event.target.valueAsNumber)}
								onPointerMove={(event) => {
									if (event.pointerType !== "mouse") return;
									const { left, width } = event.currentTarget.getBoundingClientRect();
									setActive(Math.max(0, Math.min(counts.length - 1, Math.floor((event.clientX - left) * counts.length / width))));
								}} />
						</div>
						<div className="label mt-2 flex justify-between text-muted"><span>2000</span><span>2023</span></div>
					</div>
					<figcaption className="mt-5 text-sm text-muted">Each dot is one of your 50 closest matches, before filtering by year. Slide across to explore.</figcaption>
				</>
			)}
		</figure>
	);
}
