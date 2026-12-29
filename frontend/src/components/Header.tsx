"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import GenreGrid from "./GenreGrid";

export default function Header() {
	const dialog = useRef<HTMLDialogElement>(null);
	const [samples, setSamples] = useState(false);

	function open(showSamples: boolean) {
		setSamples(showSamples);
		dialog.current?.showModal();
	}

	return (
		<header className="shell flex items-center justify-between gap-3 py-6 lg:py-8">
			<Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-[-0.055em] sm:text-2xl">
				<svg viewBox="0 0 36 36" className="size-7 text-vermilion sm:size-9" aria-hidden="true">
					<path stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" d="M4 15v6m7-12v18m7-24v30m7-24v18m7-12v6" />
				</svg>
				Musicotherapy
			</Link>
			<nav className="flex items-center gap-4 text-xs font-medium sm:gap-9 sm:text-[0.95rem]">
				<button onClick={() => open(false)} className="hover:text-vermilion">
					<span className="sm:hidden">About</span><span className="hidden sm:inline">How it works</span>
				</button>
				<button onClick={() => open(true)} className="flex items-center gap-2 hover:text-vermilion">
					<span className="sm:hidden">Samples</span><span className="hidden sm:inline">Sample cases</span>
					<svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.5" fill="none" aria-hidden="true">
						<path d="M1 1h4v4H1zM9 1h4v4H9zM1 9h4v4H1zM9 9h4v4H9z" />
					</svg>
				</button>
			</nav>
			<dialog
				ref={dialog}
				aria-labelledby="dialog-title"
				className="m-auto max-h-[90svh] w-[min(92%,36rem)] rounded-2xl bg-paper text-ink shadow-xl open:animate-appear"
				onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}
			>
				<div className="p-6 sm:p-10">
					<div className="mb-6 flex items-center justify-between">
						<h2 className="display text-5xl" id="dialog-title">{samples ? "Sample cases" : "How it works"}</h2>
						<button aria-label="Close" className="size-10 rounded-full border border-line text-2xl hover:border-ink" onClick={() => dialog.current?.close()}>×</button>
					</div>
					{samples ? <GenreGrid onSelect={() => dialog.current?.close()} /> : (
						<div className="space-y-5 leading-relaxed">
							<p>Pick up to five songs or set a mood. We compare seven traits, from tempo to danceability, with chart hits from 2000 to 2023.</p>
							<p>The 50 closest matches tell us your musical era and genre. You get nine songs by different artists, a second helping and a receipt to keep.</p>
							<p>No streaming login or AI key needed. Only the optional written consultation sends your notes and music preferences to OpenAI, using your own key.</p>
							<p className="text-sm text-muted">This is satire, not medical advice. The <Link href="/profile/nauqh" onClick={() => dialog.current?.close()} className="text-link">demo profile</Link> shows older case files.</p>
							<Link href="/input" className="button" onClick={() => dialog.current?.close()}>Start checkup →</Link>
						</div>
					)}
				</div>
			</dialog>
		</header>
	);
}
