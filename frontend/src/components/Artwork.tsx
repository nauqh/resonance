const inks = ["#ed572f", "#263b60", "#9eb7c2", "#f4c047", "#335d4d", "#bc5042", "#9391bd", "#f6aa87"];

export default function Artwork({ name }: { name: string }) {
	const seed = Array.from(name).reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 0);
	const ink = inks[seed % inks.length];
	const base = [1, 4, 5].includes(seed % inks.length) ? "#f8e8c6" : "#211f1b";
	const angle = (Math.floor(seed / inks.length) % 8) * 45;

	return (
		<svg viewBox="0 0 100 100" className="aspect-square w-full" aria-hidden="true">
			<rect width="100" height="100" fill={ink} />
			<g transform={`rotate(${angle} 50 50)`} fill="none" stroke={base} strokeWidth="2.6">
				{Array.from({ length: 15 }, (_, i) => {
					switch (seed % 3) {
						case 0: return <circle key={i} cx={25 + i * 2} cy="55" r={i * 4 + 3} />;
						case 1: return <ellipse key={i} cx="50" cy="50" rx="49" ry="20" transform={`rotate(${i * 12} 50 50)`} />;
						default: return <path key={i} d={`M${i * 7} -22 Q${i} 64 50 50T${i * 7} 122`} />;
					}
				})}
			</g>
			<circle cx="50" cy="50" r="7" fill={ink} stroke={base} strokeWidth="2" />
		</svg>
	);
}
