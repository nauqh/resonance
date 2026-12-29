import Image from "next/image";
import { useState } from "react";
import { appleMusic, type Data } from "@/api";
import Artwork from "@/components/Artwork";

export default function Artist({ img, name, content }: Data["artists"][number]) {
	const [failed, setFailed] = useState(false);
	return (
		<article className="flex items-start gap-5">
			<div className="aspect-square w-16 shrink-0 overflow-hidden rounded-full sm:w-28">
				{img && !failed ? (
					<Image src={img} alt="" width={130} height={130} unoptimized onError={() => setFailed(true)} className="size-full object-cover grayscale" />
				) : <Artwork name={name} />}
			</div>
			<p className="max-w-prose leading-relaxed text-muted">
				<a href={appleMusic(name)} target="_blank" rel="noreferrer" className="text-link font-bold text-ink">{name}</a> {content}
			</p>
		</article>
	);
}
