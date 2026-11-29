# How the scoring works

## Stage reached

Every interview process gets the furthest stage it reached:

| Stage | Meaning |
|---|---|
| 1 | Recruiter conversation |
| 2 | First interviews (hiring manager screen, first round) |
| 3 | Mid-loop (case, take-home, panel) |
| 4 | Final round |
| 5 | Offer |

## Affinity score

For each archetype, over a time window:

```
affinity = 100 × (w_offer × offer rate + w_final × share at stage 4 or 5 + w_depth × average stage ÷ 5) ÷ (w_offer + w_final + w_depth)
```

Default weights are 0.5, 0.3 and 0.2. Offers often come from processes with easier formats (a simple case plus behavioral rounds), so the app lets you turn the offer weight down and lean on how far you got instead.

The app shows the score for the last four years, two years and twelve months. A score that is rising in the recent windows means the market is moving toward that archetype; a falling one means it is moving away.

## Recruiter signal

High, Medium or Low per archetype, from a simple point count:

```
points = processes + recruiter pitches ÷ 2 + 2 × finals or offers + inbound processes
High ≥ 12, Medium ≥ 5, otherwise Low
```

It is a rough guide for Step 3, not a verdict. Adjust the thresholds in `app/cmf-core.js` (`signal`) if your volume is very different.

## Recruiter detection in LinkedIn messages

A conversation is flagged as a likely recruiter approach when its first message scores 3 or more:

- 2 points if it uses recruiting language (opportunity, role, position, hiring, your background, executive search, talent partner and so on)
- 1 point if it mentions product (product, PM, CPO, GPM)
- 1 point if it has a subject line (InMails usually do)

Level, company and role are guessed with regular expressions from the first message. Expect to correct some of them; every field is editable in the app.
