"use client";

import { useState, type ReactNode } from "react";

const Tabs = ({ tabs }: { tabs: Record<string, ReactNode> }) => {
	const [selected, setSelected] = useState(Object.keys(tabs)[0]);

	return (
		<div className="min-h-[480px]">
			<div role="tablist" aria-label="Case files" className="flex border-b border-line">
				{Object.keys(tabs).map((name) => (
					<button
						key={name}
						type="button"
						role="tab"
						aria-selected={name === selected}
						onClick={() => setSelected(name)}
						className="-mb-px border-b-2 border-transparent px-4 py-2 aria-selected:border-vermilion aria-selected:text-vermilion"
					>
						{name}
					</button>
				))}
			</div>
			<div role="tabpanel" aria-label={selected}>
				{tabs[selected]}
			</div>
		</div>
	);
};

export default Tabs;
