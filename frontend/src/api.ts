const BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");

export const traits = {
	danceability: "Danceability",
	energy: "Energy",
	instrumentalness: "Instrumentalness",
	loudness: "Loudness",
	valence: "Happiness",
	acousticness: "Acousticness",
	tempo: "Tempo",
};
export type Trait = keyof typeof traits;
export type Vitals = Record<Trait, number>;
export const traitKeys = Object.keys(traits) as Trait[];

type Song = { id: string; name: string; artist: string };
export type Hit = Song & { year: number; vitals: Vitals };
export type Track = Song & { duration: string };

export interface Data {
	genre: string;
	mood: string;
	color: string;
	characteristics: string[];
	artists: { name: string; img: string; content: string }[];
	tracks: Track[];
	playlist: { name: string; description: string; songs?: Track[] };
	symptoms?: Song[];
	vitals?: Vitals | null;
	years?: Record<string, number> | null;
}

export const toSlug = (name: string) =>
	name.toLowerCase().replace("&", "-and-").replace(/\W+/g, "-");

export const appleMusic = (term: string) =>
	`https://music.apple.com/us/search?term=${encodeURIComponent(term)}`;

export async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
	const response = await fetch(BASE + path, init);
	if (!response.ok) {
		const error = await response.json().catch(() => null);
		throw new Error(typeof error?.detail === "string" ? error.detail : `Request failed (${response.status}).`);
	}
	return response.json();
}

export function postJson<T>(path: string, body: object) {
	return fetchJson<T>(path, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body),
	});
}

export const sendReceipt = (recipient: string, attachment: string) =>
	postJson<string>("/receipt", { recipient, attachment });

export function soundProfile(songs: Hit[], overrides: Partial<Vitals>): Vitals {
	const profile = {} as Vitals;
	for (const key of traitKeys) {
		const total = songs.reduce((sum, song) => sum + song.vitals[key], 0);
		profile[key] = overrides[key] ?? (songs.length ? Math.round(total / songs.length) : 50);
	}
	return profile;
}

export function checkupQuery(answers: Record<string, string | number | string[] | undefined>) {
	const query = new URLSearchParams();
	for (const key of ["songs", ...traitKeys, "start", "end", "tone"]) {
		const value = answers[key];
		if (Array.isArray(value)) value.forEach((item) => query.append(key, item));
		else if (value !== undefined) query.set(key, String(value));
	}
	return query;
}

interface User {
	name: string;
	created_at: string;
	diagnoses: { content: Data }[];
}

export const getUser = async (username: string): Promise<User | undefined> => {
	const path = `${BASE}/users/${encodeURIComponent(`${username}@gmail.com`)}`;
	const responses = await Promise.all([fetch(path), fetch(`${path}/diagnoses`)]);
	if (responses.some((response) => response.status === 404)) return;
	if (responses.some((response) => !response.ok)) throw new Error("Could not load this profile.");
	const [user, diagnoses] = await Promise.all(responses.map((response) => response.json()));
	return { ...user, diagnoses };
};
