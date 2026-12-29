"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState, useTransition } from "react";
import { toast } from "sonner";
import { checkupQuery, postJson, soundProfile, traitKeys, traits, type Data, type Hit, type Vitals } from "@/api";
import moods from "@/assets/data/features.json";
import Diagnose from "@/components/Diagnosis/Diagnose";
import WorkFilter, { type FilterKey } from "@/components/Filter/WorkFilter";
import SelectBox from "@/components/SelectBox/SelectBox";
import Slider from "@/components/Slider/Slider";
import SongSearch from "@/components/SongSearch";
import Soundprint from "@/components/Soundprint";
import TextInput from "@/components/TextInput/TextInput";

export default function Input() {
	const router = useRouter();
	const [songs, setSongs] = useState<Hit[]>([]);
	const [mood, setMood] = useState<FilterKey>();
	const [overrides, setOverrides] = useState<Partial<Vitals>>({});
	const [answer, setAnswer] = useState<Data>();
	const [pending, startTransition] = useTransition();
	const vitals = soundProfile(songs, overrides);

	function setPreset(next?: FilterKey) {
		setMood(next);
		setOverrides(next ? moods[next] : {});
	}

	function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		const { start, end, tone, notes, key } = Object.fromEntries(form) as Record<string, string>;
		const settings = { songs: songs.map((song) => song.id), ...overrides, start, end, tone };
		if (start > end) return toast.error("Select a start year before the end year.");
		if (!key && !songs.length && !Object.keys(overrides).length) {
			return toast.error("Choose a song, a mood or a slider to start your checkup.");
		}
		startTransition(async () => {
			if (!key) {
				router.push(`/fetch?${checkupQuery(settings)}`);
				return;
			}
			try {
				const data = await postJson<Data>("/diagnosis", { ...settings, notes: notes.trim(), key: key.trim() });
				setAnswer(data);
				window.scrollTo(0, 0);
			} catch (error) {
				toast.error(error instanceof Error ? error.message : "The consultation failed. Please try again.");
			}
		});
	}

	if (answer) return <Diagnose data={answer} onReset={() => {
		setAnswer(undefined);
		setSongs([]);
		setPreset();
		window.scrollTo(0, 0);
	}} />;

	return (
		<main className="shell my-auto animate-appear py-8 lg:py-14">
			<form method="post" onSubmit={submit} className="grid gap-y-10 lg:grid-cols-2 lg:gap-x-[9%]">
				<div className="space-y-6">
					<div>
						<p className="label text-vermilion">Patient intake</p>
						<h1 className="display mt-3 text-[clamp(3.4rem,6vw,6.5rem)]">What’s on <em className="text-vermilion">repeat?</em></h1>
						<p className="mt-4 max-w-[47ch] leading-relaxed text-muted">Pick up to five hits from the 2000 to 2023 charts, or start with a mood. No account needed.</p>
					</div>
					<SongSearch songs={songs} onChange={(next) => { setSongs(next); if (mood) setPreset(); }} />
					<fieldset>
						<legend className="mb-2 font-medium">Set a mood</legend>
						<WorkFilter value={mood} onFilterChange={(next) => setPreset(mood === next ? undefined : next)} />
					</fieldset>
					<SelectBox />
					<TextInput />
				</div>
				<section className="border-line max-lg:border-t max-lg:pt-7 lg:border-l lg:pl-[12%]">
					<div className="mb-3 flex items-center justify-between">
						<h2 className="label text-vermilion">Your soundprint</h2>
						<button type="button" className="text-link text-sm" onClick={() => setPreset()}>Reset sliders</button>
					</div>
					<Soundprint vitals={vitals} />
					<p className="my-4 text-sm text-muted">Fine-tune the mix. Each slider runs from 0 to 100, with 50 in the middle of the charts.</p>
					{traitKeys.map((key) => (
						<Slider key={key} name={traits[key]} value={vitals[key]} onSliderChange={(value) => {
							setMood(undefined);
							setOverrides({ ...overrides, [key]: value });
						}} />
					))}
					<button type="submit" className="button mt-6 w-full" disabled={pending}>
						{pending ? "Reading your chart…" : "Diagnose my taste →"}
					</button>
				</section>
			</form>
		</main>
	);
}
