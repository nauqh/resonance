export default function Loading() {
	return (
		<main className="shell my-auto flex items-center justify-center gap-4 py-16" role="status">
			<span className="size-4 animate-pulse rounded-full bg-vermilion" />
			<p className="display text-5xl">Reading your chart…</p>
		</main>
	);
}
