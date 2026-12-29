import Link from "next/link";
import { useState } from "react";
import type { Data } from "@/api";
import Receipt from "@/components/Receipt/Receipt";

export default function Farewell({ data, onReset }: { data: Data; onReset?: () => void }) {
	const [show, setShow] = useState(false);

	return (
		<section className="border-t border-line pt-10">
			<div className="flex flex-wrap items-center gap-6">
				<button type="button" aria-expanded={show} className="button" onClick={() => setShow(!show)}>
					{show ? "Close receipt" : "Get my receipt"}
				</button>
				{onReset ? <button type="button" className="text-link" onClick={onReset}>New checkup</button> : <Link href="/input" className="text-link">New checkup</Link>}
			</div>
			{show && <Receipt data={data} />}
		</section>
	);
}
