# Resonance / Musicotherapy

A satirical music taste clinic. Choose up to five songs, start with a mood, or adjust seven audio traits. Get a diagnosis, an interactive chart, nine recommendations, and a receipt you can download. No account, streaming login or paid API is required for a standard checkup.

## Run locally

Use Python 3.13, [uv](https://docs.astral.sh/uv/getting-started/installation/), Node.js 22.18 or newer and pnpm 10. The repository tracks `uv.lock` and `frontend/pnpm-lock.yaml`. If `uv` is missing on Windows, install it with `py -m pip install uv` and reopen the terminal.

Start FastAPI from the repository root:

```sh
uv sync --locked
uv run --locked python -m uvicorn backend.app.main:app --reload --reload-dir backend
```

Start Next.js in a second terminal:

```sh
cd frontend
pnpm install --frozen-lockfile
pnpm dev
```

Open [Musicotherapy](http://localhost:3000) or the [interactive API docs](http://localhost:8000/docs). The eleven sample cases work without a backend.

## How it works

- `backend/src/engine.py` loads 2,190 hits from 2000 to 2023. The original Spotify chart files, artist metadata and supplemental `reccobeats.csv` measurements live in `assets/data/Spotify Top Hits/`. No live Spotify API is needed.
- `GET /songs?q=toxic` searches by title and artist. `GET /diagnosis` accepts repeated `songs` IDs, `tone`, `start`, `end` and individual trait values between 0 and 100. For example, try [an energetic checkup](http://localhost:8000/diagnosis?energy=85&valence=80&tone=roast).
- The engine converts audio features to percentiles, averages the selected songs, then applies manual overrides. It ranks other songs by distance and genre similarity. The closest 50 inform the genre and era chart. Year filters apply to the prescription, which includes up to nine different artists and 30 additional songs.
- `frontend/src/app/` uses the Next.js App Router, React, TypeScript and Tailwind CSS. Apple Music links search for the title and artist. They do not request library access, create playlists or play audio automatically.

## Configuration and privacy

- The frontend defaults to `http://localhost:8000`. To change it, copy `frontend/.env.example` to `frontend/.env.local` and set `NEXT_PUBLIC_API_URL` before starting or building Next.js. This address must be reachable from both the browser and the Next.js server.
- Standard checkup settings, including song IDs, appear in the results URL. Optional written consultations use `POST /diagnosis` and the visitor's OpenAI key. The API sends notes, selected songs and settings to OpenAI. The app does not save the key. Use HTTPS outside local development.
- PNG downloads work locally. To enable `POST /receipt`, set `GMAIL_USER` and `GMAIL_APP_PASSWORD` in the backend environment, or copy `.env.example` to `.env` and run `uv run --env-file .env python -m uvicorn backend.app.main:app --reload --reload-dir backend`. Never expose these credentials to the frontend.
- `backend/resonance.db` contains the legacy demo profile. The `/users` endpoints are unauthenticated demo routes, not a login system. Do not use real credentials or personal records. Protect the write and mail endpoints before exposing them publicly. SQLite writes require persistent storage.

## Checks

```sh
uv lock --check
uv run --locked python -m pytest -q backend/tests/test_api.py
uv run --locked python -m pytest -q
cd frontend
pnpm test
pnpm lint
pnpm typecheck
pnpm build
```

The Next.js build downloads fonts at build time and serves them locally. For production, run `pnpm start` in `frontend/` after building, and `uv run --locked --no-dev python -m uvicorn backend.app.main:app` from the repository root for the API. The two services have separate Vercel configurations.
