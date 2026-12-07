# Candidate-Market Fit kit

Work out which job you should go after, using your own judgment and your actual recruiter history, and end with one specific sentence: a spear, not a net.

The idea of candidate-market fit comes from Phyl Terry's *Never Search Alone*. This kit is an independent tool built around it and is not affiliated with the book or its author.

It runs in three steps:

1. **Brain dump.** You answer ten questions about where you spike, what gives you energy, what drains you, and the stage, level and domain you want. You name two to four archetypes and draft an inbound and an outbound statement.
2. **Market data.** You load your LinkedIn data export and your email history. The app flags recruiter approaches, you log every interview process and how far it went, and it scores each archetype by how far you get, over four years, two years and twelve months.
3. **Convergence.** You rank the archetypes next to their recruiter signal, decide which run on inbound and which on outbound, and write down the reasons not to. The app turns all three steps into a document you can paste into Google Docs, download as Markdown or HTML, or print to PDF.

## What's in the repo

| Path | What it is |
|---|---|
| `app/index.html` | The web app. One page, no build step, no dependencies. |
| `app/cmf-core.js` | Parsing and scoring, shared by the app and the tests. |
| `skill/candidate-market-fit/SKILL.md` | A Claude skill that runs the same three steps and searches your inbox for Step 2. |
| `templates/cmf-template.md` | The output document template. |
| `docs/scoring.md` | How stages, affinity and recruiter signal are calculated. |
| `examples/sample-state.json` | A fictional person's data, to see the app filled in. |
| `tests/` | Tests for the parser and scoring (Node 18+). |

## Run the app

Your data never leaves your computer. The app reads files in the browser and stores your work in the browser's local storage; use **Save backup** to keep a copy.

```bash
git clone https://github.com/<you>/candidate-market-fit.git
cd candidate-market-fit
python3 -m http.server 8000
```

Then open <http://localhost:8000/app/>. You can also open `app/index.html` directly; everything works except **Load sample**, which some browsers block from a file.

Unzipping the LinkedIn export needs a current Chrome, Edge, Safari or Firefox. If yours can't, unzip it yourself and add `messages.csv`.

## Get your data

**LinkedIn.** Settings → Data privacy → Get a copy of your data → "Download larger data archive". It arrives by email, usually within a day. Add the zip in Step 2. The app reads `messages.csv` and `Job Applications.csv`.

**Email.** The LinkedIn export doesn't include email. Two options:

- **With Claude:** add `skill/candidate-market-fit/` as a skill (in Claude Code, copy it into `~/.claude/skills/`; in the Claude apps, upload it as a skill) and connect your mail. Ask Claude to run Step 2 of the candidate-market fit skill. It returns JSON you paste into the app.
- **By hand:** paste CSV with the columns `company, role, date, source, channel, stage, outcome, archetype`.

## Using it with Claude

The skill can also run the whole exercise as a conversation and write the document itself, without the app. The app is the better choice when you want to see and edit the data; the skill is better for sweeping a large inbox.

## Privacy

- Nothing is uploaded. There are no analytics and no network calls besides loading the sample file.
- Don't commit your own export or backup files. `.gitignore` excludes the usual names, but check before you push a fork.

## Develop

```bash
node tests/core.test.js
```

## License

MIT. See [LICENSE](../LICENSE).
