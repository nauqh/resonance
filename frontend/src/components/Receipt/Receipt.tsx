"use client";

import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { sendReceipt, type Data } from "@/api";
import ReceiptItems, { calculateDuration } from "./ReceiptItems";

export default function Receipt({ data }: { data: Data }) {
	const paper = useRef<HTMLDivElement>(null);
	const [busy, setBusy] = useState(false);
	const { genre, mood, characteristics, artists, tracks, playlist } = data;

	async function exportReceipt(event?: FormEvent<HTMLFormElement>) {
		event?.preventDefault();
		if (!paper.current || busy) return;
		const email = event && new FormData(event.currentTarget).get("recipient");
		setBusy(true);
		try {
			const { toPng } = await import("html-to-image");
			const image = await toPng(paper.current, { pixelRatio: 2 });
			if (typeof email === "string") {
				await sendReceipt(email, image);
				toast.success("Receipt sent.");
			} else {
				const link = document.createElement("a");
				link.href = image;
				link.download = "musicotherapy.png";
				link.click();
			}
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Could not export your receipt.");
		} finally {
			setBusy(false);
		}
	}

	return (
		<div className="mt-8 grid items-center justify-items-center gap-8 rounded-xl bg-ink/5 px-3 py-10 md:grid-cols-2 md:px-8">
			<div ref={paper} className="w-full max-w-sm space-y-4 bg-white p-5 font-mono text-xs leading-relaxed shadow-lg sm:p-7">
				<div className="flex items-center justify-between border-b border-dashed pb-3">
					<h3 className="font-sans text-2xl font-bold tracking-tighter">Musicotherapy</h3>
					<span className="font-serif text-3xl text-vermilion">℞</span>
				</div>
				<p>DIAGNOSIS: {genre}<br />MOOD: {mood}<br />ARTISTS: {artists.map((artist) => artist.name).join(", ")}</p>
				<p>{characteristics[0]}</p>
				<p>PLAYLIST: {playlist.name}</p>
				<table className="w-full">
					<thead className="border-y border-dashed">
						<tr><th className="text-left">#</th><th className="text-left">PRESCRIPTION</th><th className="text-right">TIME</th></tr>
					</thead>
					<ReceiptItems items={tracks} />
					<tfoot className="border-y border-dashed">
						<tr><td colSpan={2}>{tracks.length} SONGS</td><td className="text-right">{calculateDuration(tracks)}</td></tr>
					</tfoot>
				</table>
				<p className="text-center tracking-widest">THANK YOU FOR VISITING</p>
			</div>
			<div className="grid w-full max-w-xs gap-5">
				<button className="button" disabled={busy} onClick={() => exportReceipt()}>Download receipt</button>
				<form onSubmit={exportReceipt} className="grid gap-3">
					<label className="text-sm">Or send a copy by email
						<input type="email" name="recipient" required placeholder="you@example.com" className="mt-2 w-full rounded-lg border border-line bg-paper p-3 text-base" />
					</label>
					<button type="submit" className="button-alter" disabled={busy}>Email receipt</button>
				</form>
			</div>
		</div>
	);
}
