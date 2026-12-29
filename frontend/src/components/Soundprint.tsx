import type { Vitals } from "@/api";

export default function Soundprint({ vitals }: { vitals: Vitals }) {
	const { danceability, energy, instrumentalness, loudness, valence, acousticness, tempo } = vitals;
	return (
		<svg viewBox="0 0 520 142" aria-hidden="true" fill="none" className="w-full text-vermilion">
			<path d="M0 71H520M130 0v142M260 0v142M390 0v142" stroke="currentColor" strokeOpacity=".3" strokeDasharray="2 4" />
			{Array.from({ length: 32 }, (_, i) => {
				const f = i / 31;
				const lift = f * (36 + energy * 0.83);
				const dip = (1 - f) * (45 + loudness * 0.74);
				const center = 215 + tempo * 0.9;
				return <path key={i} stroke="currentColor" strokeWidth=".85" d={`M0 71
					C ${danceability} 71, ${center - instrumentalness} ${71 - lift}, ${center} ${71 + (f - 0.5) * valence}
					S ${410 + acousticness} 71, 520 71 M0 71
					C ${94 - danceability} 71, ${center - tempo} ${71 + dip}, ${center} ${71 - (f - 0.5) * valence}
					S ${470 - acousticness} 71, 520 71`} />;
			})}
		</svg>
	);
}
