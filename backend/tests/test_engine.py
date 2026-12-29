from backend.src.engine import HITS, diagnose, search


def test_search_ignores_case_accents_and_word_order():
    assert search("beyonce crazy")[0]["artist"] == "Beyoncé"
    assert search("britney TOXIC")[0]["name"] == "Toxic"
    assert search("no such song") == []


def test_songs_lead_to_their_own_kind():
    song = search("in the end linkin park")[0]
    diagnosis = diagnose([song["id"]], 2000, 2023, "elegant")
    assert diagnosis["genre"].endswith("Alternative Metal")
    assert [song["id"] for song in diagnosis["symptoms"]] == [song["id"]]
    assert diagnosis["vitals"] == song["vitals"]

    tracks = diagnosis["tracks"]
    assert len({track["artist"] for track in tracks}) == 9
    assert "In the End" not in [track["name"] for track in tracks]
    assert "Linkin Park" not in [artist["name"] for artist in diagnosis["artists"]]
    spare = diagnosis["playlist"]["songs"]
    assert len(spare) == 30 and not [track for track in spare if track in tracks]


def test_vitals_change_the_songs_and_the_words():
    def visit(level):
        return diagnose([], 2000, 2023, "roast", energy=level, valence=level)

    wild, tired = visit(100), visit(0)
    assert "restless" in wild["mood"] and "drowsy" in tired["mood"]
    assert wild["color"] != tired["color"]
    assert not {t["name"] for t in wild["tracks"]} & {t["name"] for t in tired["tracks"]}


def test_years_limit_the_songs_in_either_order():
    for start, end in [(2004, 2006), (2006, 2004)]:
        tracks = diagnose([], start, end, "gentle")["tracks"]
        years = [HITS.set_index(["name", "artist"]).loc[(t["name"], t["artist"]), "year"] for t in tracks]
        assert len(years) == 9 and set(years) <= {2004, 2005, 2006}


def test_the_least_specific_visit_still_gets_an_answer():
    diagnosis = diagnose(["unknown"], 2020, 2020, "gentle")
    assert diagnosis["genre"].startswith("Mild") and diagnosis["mood"] == "unremarkable"
    assert diagnosis["tracks"] and sum(diagnosis["years"].values()) == 50
