"use client";

import type { Data } from "@/api";
import Diagnosis from "./Diagnosis";
import Farewell from "./Farewell";

export default function Diagnose({ data, onReset }: { data: Data; onReset?: () => void }) {
	return (
		<Diagnosis data={data}>
			<Farewell data={data} onReset={onReset} />
		</Diagnosis>
	);
}
