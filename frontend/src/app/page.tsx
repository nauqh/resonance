"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toSlug } from "@/api";
import { genres } from "@/components/GenreGrid";
import Turntable from "@/components/Turntable";
import Typewriter from "@/components/Typewriter/Typewriter";

export default function Home() {
	const router = useRouter();

	function surprise() {
		const genre = genres[Math.floor(Math.random() * genres.length)];
		router.push(`/diagnose/${toSlug(genre)}`);
	}

	return (
		<main className="shell grid flex-1 items-center gap-6 pt-6 pb-10 md:grid-cols-[.94fr_1.06fr] md:gap-0 md:pt-2 md:pb-12">
			<section>
				<p className="label mb-5 flex items-center gap-3 text-vermilion md:mb-7">
					<span className="size-2 rounded-full bg-current" /> Music taste clinic
				</p>
				<h1 className="display text-[clamp(4.3rem,17vw,7.5rem)] leading-[0.92] md:text-[min(9.4vw,9.25rem)]">
					How sick is<br />your <em className="text-vermilion"><Typewriter text="music?" delay={95} /></em>
				</h1>
				<p className="mt-6 max-w-[36ch] text-[1.05rem] leading-relaxed text-[#504c45] md:mt-8 lg:text-xl">
					Tell us which songs you can’t quit. We’ll diagnose your taste and prescribe nine new ones.
				</p>
				<div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4 lg:mt-9">
					<Link href="/input" className="button group lg:min-h-15 lg:px-8 lg:text-lg">
						Start checkup
						<svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="1.7" fill="none" className="transition-transform group-hover:translate-x-1" aria-hidden="true"><path d="M2 12h19m-8-8 8 8-8 8" /></svg>
					</Link>
					<button onClick={surprise} className="flex items-center gap-2 text-sm font-medium hover:text-vermilion lg:text-base">
						<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden="true"><path d="M2 6h2c6 0 9 12 14 12h4m-4-4 4 4-4 4M2 18h2c2 0 3-1 5-3m6-7q2-2 4-2h3m-4-4 4 4-4 4" /></svg>
						Surprise me
					</button>
				</div>
			</section>
			<div className="mx-auto w-full max-w-[min(55svh,29rem)] animate-appear md:max-w-[78svh]">
				<Turntable />
			</div>
		</main>
	);
}
