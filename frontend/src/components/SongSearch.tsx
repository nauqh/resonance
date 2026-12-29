import { useEffect, useRef, useState } from "react";
import { fetchJson, type Hit } from "@/api";

interface SongSearchProps {
	songs: Hit[];
	onChange: (songs: Hit[]) => void;
}

export default function SongSearch({ songs, onChange }: SongSearchProps) {
	const input = useRef<HTMLInputElement>(null);
	const [query, setQuery] = useState("");
	const [results, setResults] = useState<Hit[]>([]);
	const [message, setMessage] = useState("");
	const [index, setIndex] = useState(0);
	const term = query.trim();
	const matches = results.filter((hit) => !songs.some((song) => song.id === hit.id));

	useEffect(() => {
		if (term.length < 2) return;
		const controller = new AbortController();
		const timer = setTimeout(async () => {
			try {
				const hits = await fetchJson<Hit[]>(`/songs?q=${encodeURIComponent(term)}`, { signal: controller.signal });
				setResults(hits);
				setMessage(hits.length ? "Already on your list." : "No chart hits found. Try another title or a mood.");
			} catch {
				if (!controller.signal.aborted) setMessage("Song search is unavailable. Try a sample case instead.");
			}
		}, 180);
		return () => { clearTimeout(timer); controller.abort(); };
	}, [term]);

	function change(text: string) {
		if (text.trim() !== term) {
			setResults([]);
			setIndex(0);
			setMessage(text.trim().length < 2 ? "Enter at least two characters." : "Searching…");
		}
		setQuery(text);
	}

	function pick(hit: Hit) {
		onChange([...songs, hit]);
		change("");
		input.current?.focus();
	}

	return (
		<div className="relative">
			<label htmlFor="song" className="mb-2 flex justify-between font-medium">
				Song or artist <span className="label self-center text-muted">{songs.length} / 5</span>
			</label>
			<div className="flex min-h-13 items-center gap-3 rounded-xl border border-ink/40 bg-white/40 px-4 focus-within:border-ink">
				<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
				<input id="song" ref={input} type="search" autoComplete="off" maxLength={100} value={query} disabled={songs.length >= 5}
					placeholder={songs.length >= 5 ? "Five songs selected" : "Try Toxic or Frank Ocean"}
					className="min-w-0 flex-1 py-3 outline-none!" role="combobox" aria-autocomplete="list" aria-controls="hits"
					aria-expanded={!!term} aria-activedescendant={matches[index] ? `hit-${index}` : undefined}
					onChange={(e) => change(e.target.value)} onBlur={() => change("")}
					onKeyDown={(e) => {
						if (e.key === "Escape") change("");
						if (e.key === "Enter" && term) {
							e.preventDefault();
							if (matches[index]) pick(matches[index]);
						}
						if (matches.length && ["ArrowUp", "ArrowDown"].includes(e.key)) {
							e.preventDefault();
							const next = (index + (e.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length;
							setIndex(next);
							document.getElementById(`hit-${next}`)?.scrollIntoView({ block: "nearest" });
						}
					}} />
			</div>
			<div hidden={!term} className="absolute z-10 mt-2 max-h-60 w-full overflow-auto rounded-xl border border-line bg-paper p-1 shadow-xl">
				{!matches.length && <p role="status" className="p-3 text-sm text-muted">{message}</p>}
				<ul id="hits" role="listbox" aria-label="Matching songs">
					{matches.map((hit, i) => (
						<li key={hit.id} role="option" id={`hit-${i}`} aria-selected={index === i}
							className="flex cursor-pointer items-center justify-between gap-3 rounded-lg p-3 text-sm aria-selected:bg-ink/7"
							onMouseDown={(e) => e.preventDefault()} onMouseMove={() => setIndex(i)} onClick={() => pick(hit)}>
							<span><b>{hit.name}</b> · {hit.artist}</span><span className="label">{hit.year}</span>
						</li>
					))}
				</ul>
			</div>
			<ul aria-label="Selected songs" className="divide-y divide-line">
				{songs.map((song) => (
					<li key={song.id} className="flex items-center justify-between gap-2 py-2 text-sm">
						<span><b>{song.name}</b> · {song.artist}</span>
						<button type="button" aria-label={`Remove ${song.name}`} className="size-8 shrink-0 text-xl hover:text-vermilion" onClick={() => onChange(songs.filter((s) => s.id !== song.id))}>×</button>
					</li>
				))}
			</ul>
		</div>
	);
}
