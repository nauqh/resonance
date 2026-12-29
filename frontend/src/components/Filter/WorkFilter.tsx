import moods from "@/assets/data/features.json";

export type FilterKey = keyof typeof moods;

interface WorkFilterProps {
	value?: FilterKey;
	onFilterChange: (filter: FilterKey) => void;
}

export default function WorkFilter({ value, onFilterChange }: WorkFilterProps) {
	return (
		<div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
			{(Object.keys(moods) as FilterKey[]).map((mood) => (
				<button
					key={mood}
					type="button"
					aria-pressed={mood === value}
					onClick={() => onFilterChange(mood)}
					className="rounded-full border border-line px-4 py-2 text-sm font-medium transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper"
				>
					{mood}
				</button>
			))}
		</div>
	);
}
