import { useState } from "react";

export default function TextInput() {
	const [enabled, setEnabled] = useState(false);
	const field = "mt-1 w-full rounded-lg border border-line p-3 font-normal";
	return (
		<div className="text-sm">
			<label className="flex w-fit cursor-pointer items-center gap-2 text-muted">
				<input type="checkbox" className="size-4 accent-vermilion" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
				Add a written consultation with OpenAI
			</label>
			{enabled && (
				<div className="mt-4 grid gap-4">
					<p className="leading-relaxed text-muted">This sends your notes, songs and settings to OpenAI through our server. Your key pays for the request. We don’t save it.</p>
					<label className="font-medium">What else do you listen to?
						<textarea required name="notes" minLength={3} maxLength={500} rows={3} placeholder="Soft Korean indie on rainy mornings" className={field} />
					</label>
					<label className="font-medium">Your OpenAI API key
						<input required name="key" type="password" autoComplete="off" placeholder="sk-..." className={field} />
					</label>
				</div>
			)}
		</div>
	);
}
