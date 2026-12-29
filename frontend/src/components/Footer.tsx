export default function Footer() {
	return (
		<footer className="shell mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line py-5 text-xs text-muted md:py-6 md:text-sm">
			<span>Made by <a href="https://nauqh.github.io/" className="text-link">Minh Quan</a></span>
			<a href="https://nauqh.github.io/visualisation.html" className="hidden hover:text-vermilion sm:block">
				A Century of Sound and Rhythm ↗
			</a>
			<a href="https://github.com/nauqh/resonance" className="hover:text-vermilion">Source code ↗</a>
		</footer>
	);
}
