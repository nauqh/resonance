const years = Array.from({ length: 24 }, (_, i) => 2000 + i);
const field = "h-11 w-full rounded-lg border border-line bg-transparent px-2 text-sm hover:border-ink";

export default function SelectBox() {
	return (
		<div className="grid gap-5 sm:grid-cols-2">
			<label>
				<span className="mb-2 block font-medium">Doctor’s tone</span>
				<select name="tone" className={field}>
					<option value="gentle">Be gentle</option>
					<option value="elegant">Light and elegant</option>
					<option value="roast">Roast me</option>
				</select>
			</label>
			<fieldset>
				<legend className="mb-2 font-medium">Chart years</legend>
				<div className="flex items-center gap-2">
					{["start", "end"].map((name) => (
						<select key={name} name={name} aria-label={name === "start" ? "First chart year" : "Last chart year"}
							defaultValue={name === "start" ? years[0] : years.at(-1)} className={field}>
							{years.map((year) => <option key={year}>{year}</option>)}
						</select>
					))}
				</div>
			</fieldset>
		</div>
	);
}
