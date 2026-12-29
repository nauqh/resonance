from typing import Annotated

import openai
from fastapi import FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware

from ..src import engine, llm
from ..src.receipt import send_email
from . import database, models
from .routers import user
from .schemas import Checkup, Consultation, Diagnosis, Hit, Receipt

models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title='Resonance',
              summary="Music taste analysis and recommendation system",
              version='2.0.0')

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"])

app.include_router(user.router)


@app.get("/")
def root():
    return {"message": "Root endpoint"}


@app.get("/songs")
def find_songs(q: Annotated[str, Query(min_length=2, max_length=100)]) -> list[Hit]:
    return engine.search(q)


@app.get("/diagnosis")
def get_diagnosis(checkup: Annotated[Checkup, Query()]) -> Diagnosis:
    return engine.diagnose(**checkup.model_dump())


@app.post("/diagnosis")
def write_diagnosis(visit: Consultation) -> Diagnosis:
    """Songs beyond the hits on file, described in words and written up by OpenAI."""
    key = visit.key.get_secret_value().strip()
    if not key or len(visit.notes.strip()) < 3:
        raise HTTPException(422, "Enter a key and at least three characters of notes.")
    checkup = engine.diagnose(**visit.model_dump(exclude={"notes", "key"}))
    songs = "; ".join(f"{song['name']} by {song['artist']}" for song in checkup["symptoms"])
    vitals = ", ".join(f"{vital} {value}" for vital, value in checkup["vitals"].items())
    described = "\n".join([
        visit.notes,
        f"Songs I keep on repeat: {songs or 'none named'}",
        f"What I am in the mood for, from 0 to 100 where 50 is average: {vitals}",
        f"Recommend songs from {min(visit.start, visit.end)} to {max(visit.start, visit.end)}.",
    ])
    try:
        writeup = llm.write(key, visit.tone, described)
    except openai.AuthenticationError:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "OpenAI rejected this key.")
    except openai.RateLimitError:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS,
                            "OpenAI refused: this key is out of credit or over its limit.")
    except (openai.OpenAIError, ValueError):
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, "OpenAI did not send a usable diagnosis.")

    tracks = [song.model_dump() for song in writeup.tracks]
    return {
        **writeup.model_dump(),
        "artists": [artist.model_dump() | {"img": engine.photo(artist.name)} for artist in writeup.artists],
        "tracks": tracks[:9],
        "playlist": {
            "name": f"More {writeup.genre}",
            "description": "In case the nine songs wear off.",
            "songs": tracks[9:],
        },
        "symptoms": checkup["symptoms"],
        "vitals": checkup["vitals"],
        "years": checkup["years"],
    }


@app.post("/receipt", status_code=status.HTTP_201_CREATED)
def send_receipt(receipt: Receipt):
    try:
        send_email(receipt.recipient, receipt.attachment)
    except ValueError:
        raise HTTPException(422, "The receipt must be a PNG image.")
    except RuntimeError:
        raise HTTPException(503, "Email is not configured. Download your receipt instead.")
    except OSError:
        raise HTTPException(502, "Could not send the receipt. Please try again later.")
    return f"Sent email to {receipt.recipient}"
