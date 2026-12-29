import { useEffect, useState } from "react";

interface TypewriterProps {
	text: string;
	delay: number;
	/** Shows all of it at once, for visitors who do not want to wait */
	skip?: boolean;
	onComplete?: () => void;
}

/** Types on top of its own finished text, so nothing on the page moves meanwhile. */
const Typewriter = ({ text, delay, skip, onComplete }: TypewriterProps) => {
	const [currentIndex, setCurrentIndex] = useState(0);
	const typed = skip ? text.length : currentIndex;
	const complete = typed >= text.length;

	useEffect(() => {
		if (complete) {
			onComplete?.();
			return;
		}
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
			const timeout = setTimeout(() => setCurrentIndex(text.length));
			return () => clearTimeout(timeout);
		}
		const timeout = setTimeout(() => setCurrentIndex(typed + 1), delay);
		return () => clearTimeout(timeout);
	}, [typed, complete, delay, onComplete, text]);

	return (
		<>
			<span className="sr-only">{text}</span>
			<span aria-hidden>
				{text.slice(0, typed)}
				{!complete && <span className="caret" />}
				<span className="invisible">{text.slice(typed)}</span>
			</span>
		</>
	);
};

export default Typewriter;
