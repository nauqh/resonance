import assert from "node:assert/strict";
import test from "node:test";
import { appleMusic, checkupQuery, soundProfile, traitKeys } from "./api.ts";

test("checkup URLs repeat song ids and never include private fields", () => {
	const params = checkupQuery({
		songs: ["a", "b"], energy: 0, tone: "roast", notes: "private", key: "private",
	});
	assert.equal(params.toString(), "songs=a&songs=b&energy=0&tone=roast");
});

test("sliders follow the selected songs unless manually set, including zero", () => {
	const song = (value) => ({ vitals: Object.fromEntries(traitKeys.map((key) => [key, value])) });
	const profile = soundProfile([song(50), song(80)], { valence: 0 });
	assert.equal(profile.energy, 65);
	assert.equal(profile.valence, 0);
	assert.equal(soundProfile([], {}).tempo, 50);
});

test("Apple Music searches keep artist names and punctuation intact", () => {
	const term = "Beyoncé & JAY-Z / #1";
	const link = new URL(appleMusic(term));
	assert.equal(link.hostname, "music.apple.com");
	assert.equal(link.searchParams.get("term"), term);
});
