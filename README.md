# Hudson Approach

[Play Hudson Approach](https://hudson-approach.vercel.app/)

Control arrivals and departures in a fictional version of New York airspace. Start with a guided landing at JFK, then manage crossing traffic, handoffs, and moving storms. Complete six shifts or try endless Overtime.

## First landing

Select JBU214. Set altitude to 3,000 ft and speed to 170 kt. Choose **Direct JFK**, then **Clear to land**. The jet needs time to descend and slow down. Space pauses the simulation while you issue commands.

| Key | Action |
| --- | --- |
| Space | Pause or resume |
| 1, 2, 4 | Set simulation speed |
| N | Select the next aircraft |
| D | Fly direct |
| H | Enter or exit a hold |
| L | Issue landing clearance or hand off a departure |
| ? | Open the flight guide |

## Run locally

Serve the static files with Python 3.

```sh
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000 in a modern browser. Scores and settings are stored locally. Optional spoken readbacks depend on browser support.

## Tests and deployment

Run `node tests/playthrough.cjs` from the project root with Node.js 22 or newer. The tests fly all six shifts, try 400 tutorial clearance timings, and exercise holding and separation rules. Vercel runs the same suite before serving `dist/`.

The game uses plain JavaScript, HTML Canvas, and CSS. No package installation or API keys are required. The bundled DM Sans fonts are distributed under the [SIL Open Font License](dist/OFL.txt).

For entertainment only. The chart and procedures are simplified for gameplay.
