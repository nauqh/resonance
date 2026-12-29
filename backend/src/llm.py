from langchain_openai import ChatOpenAI
from pydantic import BaseModel, Field

MODEL = "gpt-6-luna"

MANNERS = {
    "gentle": "Be kind and reassuring.",
    "elegant": "Be light, elegant and dryly witty.",
    "roast": "Roast the taste without mercy, but never the person.",
}

CONTEXT = """You are the doctor at Musicotherapy, a satirical clinic for awful music taste.
A patient tells you what they listen to. Diagnose the taste and prescribe songs they are likely
to enjoy. Only prescribe real, released songs, and none that the patient already mentioned.
Write in English, in the second person, without emoji. {manner}"""


class Artist(BaseModel):
    name: str
    content: str = Field(description='Their style in two sentences that continue the name, so they start with "is"')


class Song(BaseModel):
    name: str
    artist: str


class Writeup(BaseModel):
    genre: str = Field(description="The genre that fits the description best, in at most four words")
    mood: str = Field(description="Three adjectives, written like: uplifting - harmonious - lyrical")
    color: str = Field(description="A color that matches the mood, as hex code", pattern="^#[0-9a-fA-F]{6}$")
    characteristics: list[str] = Field(min_length=2, max_length=2, description="Two paragraphs of about 50 words each")
    artists: list[Artist] = Field(min_length=2, max_length=2, description="Two artists who represent the genre")
    tracks: list[Song] = Field(min_length=21, max_length=21, description="Nine songs by nine different artists, then 12 more in the same style")


def write(key: str, tone: str, description: str) -> Writeup:
    model = ChatOpenAI(api_key=key, model=MODEL, reasoning_effort="low", timeout=60, max_retries=1)
    return model.with_structured_output(Writeup).invoke([
        ("system", CONTEXT.format(manner=MANNERS[tone])),
        ("human", description),
    ])
