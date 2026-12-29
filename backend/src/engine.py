"""Content-based filtering: finds the hits nearest to a few songs or to a set of vitals."""
import ast
import re
import unicodedata
from pathlib import Path

import numpy as np
import pandas as pd

DATA = Path(__file__).parents[2] / "assets" / "data" / "Spotify Top Hits"
VITALS = ["danceability", "energy", "instrumentalness", "loudness", "valence", "acousticness", "tempo"]
FIRST_YEAR, LAST_YEAR = 2000, 2023
CROWD = 50
GENRE_WEIGHT = 40

# What a low and a high value of each vital feels like
ADJECTIVES = {
    "danceability": ("stiff", "loose"),
    "energy": ("drowsy", "restless"),
    "instrumentalness": ("talkative", "speechless"),
    "loudness": ("hushed", "loud"),
    "valence": ("gloomy", "sunny"),
    "acousticness": ("electric", "unplugged"),
    "tempo": ("sluggish", "hurried"),
}
COMPARISONS = {
    "danceability": ("harder to dance to", "easier to dance to"),
    "energy": ("calmer", "more restless"),
    "instrumentalness": ("wordier", "more instrumental"),
    "loudness": ("quieter", "louder"),
    "valence": ("sadder", "happier"),
    "acousticness": ("more electronic", "more acoustic"),
    "tempo": ("slower", "faster"),
}
# Quartiles of how far the songs on file are from the average one
SEVERITY = [(22, "Mild"), (26, "Chronic"), (30, "Acute"), (np.inf, "Terminal")]
# From happy to restless, sad, calm and back, in steps of 45 degrees
COLORS = ["#d98c00", "#f0652f", "#e5383b", "#a4286a", "#5f4bb6", "#2f6690", "#2a7f7f", "#5b8c3a"]
NOTES = {
    "gentle": (
        "Your music taste leans a bit towards {genre}. Of the 50 hits closest to it, {count} charted in "
        "{year}, more than in any other year, so it has been resting there comfortably for a while. "
        "Nothing to worry about.",
        "It is also {finding}, which is perfectly normal for someone in your condition. Take one song a "
        "day with a glass of water, and call us if anything new starts to sound good.",
    ),
    "elegant": (
        "One does not simply listen to {genre}. One settles into it, preferably around {year}: {count} of "
        "the 50 hits closest to your taste charted that year, more than in any other. We are told it was "
        "a good one.",
        "Your taste is {finding}. A refined condition, and a rather common one. We prescribe nine songs, "
        "to be taken in the evening with the curtains half drawn.",
    ),
    "roast": (
        "Time of death: {year}. That is when {count} of the 50 hits closest to your taste charted, more "
        "than in any other year. Everything you have played since is an echo of {genre}, and the "
        "neighbours have noticed.",
        "The body is {finding}. There is no cure for {genre}. These nine songs only dull the pain, and "
        "mostly ours.",
    ),
}
PLAYLISTS = {
    "gentle": "A little more {genre}",
    "elegant": "{genre} by candlelight",
    "roast": "{genre} you will play anyway",
}
FAME = [
    "The most popular track in our records is {song}. Start there.",
    "If you allow yourself only one song, make it {song}.",
]


def _plain(text: str) -> str:
    """Drop case and accents, so that "beyonce" finds Beyoncé."""
    letters = unicodedata.normalize("NFKD", text)
    return "".join(c for c in letters if not unicodedata.combining(c)).casefold()


def _load() -> pd.DataFrame:
    columns = ["id", "name", "artist", "duration_ms", "popularity", *VITALS]
    charts = pd.concat(
        pd.read_csv(path, usecols=lambda column: column in columns).assign(year=int(path.name[:4]))
        for path in sorted((DATA / "track").glob("*_tracks.csv"))
    )
    # ReccoBeats fills gaps in the chart features after 2016.
    measured = pd.read_csv(DATA / "reccobeats.csv", index_col="id")
    tracks = charts.drop_duplicates("id").set_index("id").fillna(measured).dropna(subset=VITALS)
    tracks = tracks.reset_index().rename(columns={"artist": "artist_id"})
    artists = pd.read_csv(
        DATA / "cleaned_artist.csv",
        usecols=["id", "name", "genres", "images"],
        converters={column: ast.literal_eval for column in ["genres", "images"]},
    ).rename(columns={"id": "artist_id", "name": "artist"})
    artists["img"] = [images[0]["url"] if images else "" for images in artists.pop("images")]

    hits = tracks.merge(artists, on="artist_id").sort_values("popularity", ascending=False)
    hits = hits.drop_duplicates(["name", "artist_id"], ignore_index=True)
    # Below 0.5 there is a singer, and the traces measured there mean nothing
    hits["instrumentalness"] = hits["instrumentalness"].where(hits["instrumentalness"] > 0.5, 0)
    # As percentiles every vital weighs the same, and 50 is the average hit
    hits[VITALS] = hits[VITALS].rank(pct=True) * 100
    hits["text"] = (hits["name"] + " " + hits["artist"]).map(_plain)
    return hits


HITS = _load()
HAS_GENRE = HITS["genres"].str.join("|").str.get_dummies()
RARITY = np.log(len(HITS) / HAS_GENRE.sum())
_tfidf = HAS_GENRE * RARITY
STYLE = _tfidf.div(np.sqrt((_tfidf**2).sum(axis=1)).replace(0, 1), axis=0)


def search(query: str) -> list[dict]:
    """The most popular hits whose title and artist contain every word of the query."""
    found = HITS
    for word in _plain(query).split():
        found = found[found["text"].str.contains(word, regex=False)]
    return [
        {**hit, "vitals": {vital: round(hit[vital]) for vital in VITALS}}
        for hit in found.head(8).to_dict("records")
    ]


def diagnose(songs: list[str], start: int, end: int, tone: str, **vitals: float | None) -> dict:
    """Vitals that are given win over those of the songs, and what is left counts as average."""
    picked = HITS[HITS["id"].isin(songs)]
    target = pd.Series(50.0, VITALS)
    target.update(picked[VITALS].mean())
    target.update(pd.Series(vitals, dtype=float))

    distance = ((HITS[VITALS] - target) ** 2).mean(axis=1) ** 0.5
    if len(picked):
        distance += GENRE_WEIGHT * (1 - STYLE @ STYLE.loc[picked.index].mean())
    nearest = HITS.loc[distance.drop(picked.index).sort_values().index]
    crowd = nearest.head(CROWD)
    wanted = nearest[nearest["year"].between(*sorted((start, end)))]
    tracks = wanted.drop_duplicates("artist_id").head(9)
    spare = wanted.drop(tracks.index).head(30)

    genre = _proper((HAS_GENRE.loc[crowd.index].sum() * RARITY).idxmax())
    years = crowd["year"].value_counts().reindex(range(FIRST_YEAR, LAST_YEAR + 1), fill_value=0)
    distance_from_average = ((target - 50) ** 2).mean() ** 0.5
    severity = next(name for limit, name in SEVERITY if distance_from_average < limit)
    unusual = _unusual(target)
    playlist = PLAYLISTS[tone].format(genre=genre)
    known = {"genre": genre, "year": years.idxmax(), "count": years.max(), "finding": _finding(target, unusual)}
    angle = np.degrees(np.arctan2(target["energy"] - 50, target["valence"] - 50))

    return {
        "genre": f"{severity} {genre}",
        "mood": " - ".join(ADJECTIVES[vital][int(target[vital] > 50)] for vital in unusual[:3]) or "unremarkable",
        "color": COLORS[round(angle / 45) % 8],
        "characteristics": [note.format(**known) for note in NOTES[tone]],
        "artists": _specialists(crowd[~crowd["artist_id"].isin(picked["artist_id"])]),
        "tracks": _listed(tracks),
        "playlist": {
            "name": playlist[0].upper() + playlist[1:],
            "description": "The songs on file that come closest to your nine, in case those wear off.",
            "songs": _listed(spare),
        },
        "symptoms": picked[["id", "name", "artist"]].to_dict("records"),
        "vitals": target.round().astype(int).to_dict(),
        "years": years.to_dict(),
    }


def photo(artist: str) -> str:
    own = HITS[HITS["artist"].map(_plain) == _plain(artist)]
    return own["img"].iloc[0] if len(own) else ""


def _proper(genre: str) -> str:
    """Spotify writes its genres in lower case only."""
    return re.sub(r"\b(Atl|Ccm|Dfw|Dnb|Edm|La|Lds|Nyc|Nz|Rj|Ukg?)\b", lambda name: name[0].upper(), genre.title())


def _unusual(target: pd.Series) -> list[str]:
    """The vitals from the oddest down. Within 5 of the average is too little to call a trait."""
    return sorted(
        (vital for vital in VITALS if abs(target[vital] - 50) > 5), key=lambda vital: -abs(target[vital] - 50)
    )


def _finding(target: pd.Series, unusual: list[str]) -> str:
    file = f"the {len(HITS):,} hits we keep on file"
    if not unusual:
        return f"as average as {file} put together"
    first, *others = [
        (COMPARISONS[vital][int(target[vital] > 50)], min(99, round(50 + abs(target[vital] - 50)))) for vital in unusual[:2]
    ]
    more = "".join(f", and {comparison} than {share}%" for comparison, share in others)
    return f"{first[0]} than {first[1]}% of {file}{more}"


def _listed(tracks: pd.DataFrame) -> list[dict]:
    return [
        {
            "id": track.id,
            "name": track.name,
            "artist": track.artist,
            "duration": "{}:{:02}".format(*divmod(round(track.duration_ms / 1000), 60)),
        }
        for track in tracks.itertuples(index=False)
    ]


def _specialists(crowd: pd.DataFrame) -> list[dict]:
    """The two artists with the most songs among the closest hits."""
    songs = crowd.groupby("artist_id", sort=False).size().sort_values(ascending=False, kind="stable")
    specialists = []
    for artist_id, ending in zip(songs.index, FAME):
        own = HITS[HITS["artist_id"] == artist_id]
        artist, first, last = own.iloc[0], own["year"].min(), own["year"].max()
        style = f", mostly with {' and '.join(map(_proper, artist['genres'][:2]))}" if artist["genres"] else ""
        if len(own) == 1:
            content = f"charted once, in {first}, and never quite got over it."
        else:
            span = f"from {first} to {last}" if first < last else f"in {first}"
            content = f"charted {len(own)} times {span}{style}."
        content += " " + ending.format(song=artist["name"])
        specialists.append({"name": artist["artist"], "content": content, "img": artist["img"]})
    return specialists
