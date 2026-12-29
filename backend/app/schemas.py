from datetime import datetime
from typing import Literal

from pydantic import BaseModel, EmailStr, Field, SecretStr

from ..src.engine import FIRST_YEAR, LAST_YEAR
from ..src.llm import Artist, Song, Writeup

Percentile = Field(None, ge=0, le=100, description="Compared to the hits on file, where 50 is average")
Year = {"ge": FIRST_YEAR, "le": LAST_YEAR}


class Symptom(Song):
    id: str


class Hit(Symptom):
    year: int
    vitals: dict[str, int]


class Checkup(BaseModel):
    songs: list[str] = Field([], max_length=5, description="Ids from /songs")
    danceability: float | None = Percentile
    energy: float | None = Percentile
    instrumentalness: float | None = Percentile
    loudness: float | None = Percentile
    valence: float | None = Percentile
    acousticness: float | None = Percentile
    tempo: float | None = Percentile
    start: int = Field(FIRST_YEAR, **Year)
    end: int = Field(LAST_YEAR, **Year)
    tone: Literal["gentle", "elegant", "roast"] = "gentle"


class Consultation(Checkup):
    notes: str = Field(min_length=3, max_length=500, description="The taste in the patient's own words")
    key: SecretStr = Field(description="The visitor's OpenAI key, used for this request only")


class Track(Song):
    id: str = Field("", description="Local catalog identifier, empty for suggested titles outside the catalog")
    duration: str = ""


class Specialist(Artist):
    img: str = ""


class Playlist(BaseModel):
    name: str
    description: str
    songs: list[Track]


class Diagnosis(Writeup):
    artists: list[Specialist]
    tracks: list[Track]
    playlist: Playlist
    symptoms: list[Symptom] = []
    vitals: dict[str, int] | None = None
    years: dict[int, int] | None = None


class Receipt(BaseModel):
    recipient: EmailStr
    attachment: str = Field(pattern="^data:image/png;base64,", max_length=4_000_000)


class User(BaseModel):
    email: EmailStr
    password: str
    name: str


class UserOut(BaseModel):
    email: EmailStr
    name: str
    created_at: datetime


class Content(BaseModel):
    genre: str
    mood: str
    color: str
    characteristics: list[str]
    artists: list[dict]
    tracks: list[dict]
    playlist: dict


class DiagnosisOut(BaseModel):
    content: Content
