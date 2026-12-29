interface SliderProps {
	name: string;
	value: number;
	onSliderChange: (value: number) => void;
}

export default function Slider({ name, value, onSliderChange }: SliderProps) {
	return (
		<label className="grid grid-cols-[8.25rem_1fr_2rem] items-center gap-2 py-2.5 text-sm sm:gap-5">
			{name}
			<input type="range" min={0} max={100} value={value} className="slider"
				style={{ background: `linear-gradient(to right, var(--color-vermilion) ${value}%, var(--color-line) ${value}%) center / 100% 2px no-repeat` }}
				onChange={(event) => onSliderChange(event.target.valueAsNumber)} />
			<span className="text-right font-mono text-xs" aria-hidden="true">{value}</span>
		</label>
	);
}
