import httpx
import openai
import pytest
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.src import llm

client = TestClient(app)
VISIT = {"notes": "Some soft chill korean indie", "key": "sk-test", "tone": "gentle"}
WRITEUP = llm.Writeup(
    genre="Korean indie", mood="soft - warm - slow", color="#9395d3", characteristics=["One.", "Two."],
    artists=[llm.Artist(name="10CM", content="is a duo."), llm.Artist(name="beyonce", content="is on file.")],
    tracks=[llm.Song(name=f"Song {number}", artist="10CM") for number in range(21)])


def test_a_song_becomes_a_diagnosis():
    song = client.get("/songs", params={"q": "toxic"}).json()[0]
    response = client.get("/diagnosis", params={"songs": [song["id"]], "tone": "roast"})
    assert response.status_code == 200
    assert len(response.json()["tracks"]) == 9


@pytest.mark.parametrize("params", [{"energy": 101}, {"start": 1950}, {"tone": "rude"}, {"songs": ["a"] * 6}])
def test_answers_out_of_range_are_refused(params):
    assert client.get("/diagnosis", params=params).status_code == 422


def test_multiple_songs_and_manual_settings_reach_the_chart():
    songs = [client.get("/songs", params={"q": title}).json()[0]["id"] for title in ("Toxic", "Umbrella")]
    response = client.get("/diagnosis", params={"songs": songs, "energy": 0, "start": 2010, "end": 2010})
    assert response.status_code == 200
    data = response.json()
    assert {s["id"] for s in data["symptoms"]} == set(songs)
    assert data["vitals"]["energy"] == 0
    assert sum(data["years"].values()) == 50
    assert all(t["duration"] for t in data["tracks"] + data["playlist"]["songs"])


def test_receipt_without_smtp_credentials_is_recoverable(monkeypatch):
    monkeypatch.delenv("GMAIL_USER", raising=False)
    receipt = {"recipient": "listener@example.com", "attachment": "data:image/png;base64,iVBORw0KGgo="}
    assert client.post("/receipt", json=receipt).status_code == 503
    receipt["attachment"] = "data:image/png;base64,invalid!"
    assert client.post("/receipt", json=receipt).status_code == 422


def test_own_words_are_written_up_with_the_visitors_key(monkeypatch):
    calls = []
    monkeypatch.setattr(llm, "write", lambda *args: calls.append(args) or WRITEUP)
    response = client.post("/diagnosis", json=VISIT)
    diagnosis = response.json()
    assert diagnosis["tracks"][0] == {"name": "Song 0", "artist": "10CM", "duration": "", "id": ""}
    assert (len(diagnosis["tracks"]), len(diagnosis["playlist"]["songs"])) == (9, 12)
    assert [bool(artist["img"]) for artist in diagnosis["artists"]] == [False, True]
    key, tone, description = calls[0]
    assert (key, tone) == ("sk-test", "gentle") and "korean indie" in description


@pytest.mark.parametrize("error, status", [
    (openai.AuthenticationError, 401), (openai.RateLimitError, 429), (openai.InternalServerError, 502)])
def test_openai_errors_reach_the_visitor(monkeypatch, error, status):
    def fail(*_):
        raise error("no", response=httpx.Response(status, request=httpx.Request("POST", "http://x")), body=None)

    monkeypatch.setattr(llm, "write", fail)
    response = client.post("/diagnosis", json=VISIT)
    assert response.status_code == status and "sk-test" not in response.text
