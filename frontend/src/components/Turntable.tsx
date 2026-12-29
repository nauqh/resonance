"use client";

import { useId, useState } from "react";
import styles from "./Turntable.module.css";

function Tonearm() {
	return (
		<svg viewBox="0 0 600 540" className={styles.arm} fill="none">
			<defs>
				<linearGradient id="chrome">
					<stop stopColor="#272723"/><stop offset=".12" stopColor="#99978d"/>
					<stop offset=".34" stopColor="#faf9f2"/><stop offset=".52" stopColor="#d6d4ca"/>
					<stop offset=".78" stopColor="#77776f"/><stop offset=".92" stopColor="#31312e"/>
					<stop offset="1" stopColor="#b8b8b0"/>
				</linearGradient>
				<linearGradient id="steel" x2=".7" y2="1">
					<stop stopColor="#fffffa"/><stop offset=".34" stopColor="#a6a59b"/>
					<stop offset=".6" stopColor="#575751"/><stop offset="1" stopColor="#ebeae3"/>
				</linearGradient>
			</defs>
			<g transform="translate(536 108) rotate(12)">
				<circle r="40" fill="#242421" stroke="#141411" strokeWidth="2" />
				<circle r="37" stroke="url(#steel)" strokeWidth="3"/>
				<circle r="32" stroke="#eee" strokeWidth="3" strokeDasharray=".7 6"/>
				<rect x="-24" y="-86" width="48" height="50" rx="4" fill="url(#chrome)" stroke="#393732" />
				<path stroke="#1e1e1d" d="M-24-79H24m-48 29H24m-48 3H24m-48 3H24" />
				<rect x="-14" y="-36" width="28" height="73" rx="2" fill="#211f1c" />
				<path d="M0 25V192q0 18-11 31l-28 34" stroke="#2b2926" strokeWidth="16" />
				<rect x="-7" y="25" width="14" height="171" fill="url(#chrome)" />
				<path d="M0 194q0 16-11 29l-28 34" stroke="url(#steel)" strokeWidth="14" />
				<path d="M-2 194q0 15-11 28l-27 33" stroke="#fffefa" strokeWidth="2.8" opacity=".8" />
				<path d="M-8 37H8m-16 5H8m-16 5H8m-16 137H8" stroke="#282723" strokeWidth="3"/>
				<rect x="-29" y="-13" width="58" height="26" rx="4" fill="url(#chrome)" />
				<circle r="24" fill="#1a1918" stroke="url(#steel)" strokeWidth="2"/>
				<circle r="17" stroke="#767670"/>
				<circle r="12" fill="url(#steel)"/>
				<path d="M0-7V7" stroke="#454540" strokeWidth="3" />
				<g transform="translate(-36 254) rotate(40)">
					<rect x="-10" y="-20" width="20" height="25" rx="2" fill="url(#chrome)" stroke="#242422"/>
					<rect x="-10" y="42" width="20" height="13" rx="2" fill="#f44423" stroke="#211e1b"/>
					<path d="M-15 48V9l6-16H9l6 16v39Z" fill="#1b1a18" stroke="#080807" strokeWidth="2" />
					<path d="M-12 45V10l5-14H7" stroke="#787771" strokeWidth="1.6"/>
					<path d="M-6 28V12m6 16V12m6 16V12" stroke="#050504" strokeWidth="3" />
					<circle cy="37" r="3" fill="url(#steel)"/>
					<path d="M11 14h26l8-6" stroke="#171715" strokeWidth="5" strokeLinecap="round"/>
				</g>
			</g>
		</svg>
	);
}

export default function Turntable() {
	const [stopped, setStopped] = useState(false);
	const id = useId();
	return (
		<button type="button" className={styles.deck} aria-label={stopped ? "Lower tonearm and spin record" : "Lift tonearm and stop record"}
			onClick={() => setStopped(!stopped)} data-stopped={stopped}>
			<span className={styles.vinyl} aria-hidden="true">
				<svg className={styles.label} viewBox="0 0 200 200">
					<path id={id} d="M 20 100 a 80 80 0 1 1 160 0 a 80 80 0 1 1 -160 0" fill="none" />
					<text fontSize="10.5" letterSpacing="2" fontWeight="700" textAnchor="middle">
						<textPath href={`#${id}`} startOffset="25%">MUSICOTHERAPY</textPath>
						<textPath href={`#${id}`} startOffset="75%">TASTE CLINIC</textPath>
					</text>
					<path d="M51 66h28l6-10 8 23 11-40 8 27h36" stroke="currentColor" strokeWidth="3.5" fill="none" />
					<path d="M26 89h44m60 0h44M26 111h44m60 0h44" stroke="currentColor"/>
					<g fontFamily="monospace" fontWeight="bold" fontSize="10" textAnchor="middle">
						<text x="48" y="104">SIDE A</text><text x="152" y="104">33⅓</text>
					</g>
					<text x="100" y="152" textAnchor="middle" fontSize="38" fontFamily="serif" fontStyle="italic">℞</text>
				</svg>
			</span>
			<span aria-hidden="true"><Tonearm /></span>
			<span className={styles.switch} aria-hidden="true">
				<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
					<path d={stopped ? "M4 2 14 8 4 14Z" : "M3 2h3v12H3zM10 2h3v12h-3z"} />
				</svg>
			</span>
		</button>
	);
}
