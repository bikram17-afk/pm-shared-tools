# Message formats

Keep both short: recipients should get the point from the first three lines.

## Daily product-issue alert

**Email subject:** `[Product Signal] <N> product issue(s) detected - YYYY-MM-DD`

**Email body**, one block per issue:

```
<Bug | Feature Request> · <High | Low> · <Sub-Category>
<One-line summary>
Seen <frequency> time(s) so far · <Source URL>
```

End with a link to the tracking sheet (for `csv` storage, the folder path).

**Slack:** one message. First line `*Product signal - <date>:* <N> issue(s)`, then one bullet per issue: `• *<High|Low> <Bug|Request>* - <summary> (<frequency>x) <link>`. Put High severity first.

When a tracker is set up, add the ticket and owner to each issue line: `... <link> · <TICKET-123>, <status>, <owner>`.

## Weekly stack rank

**Email subject:** `[Product Signal] Weekly stack rank - week ending YYYY-MM-DD`

**Email body:**

```
This week: <total mentions> mentions, <product issue count> product issues across <distinct issue count> distinct problems.
What changed: <one or two sentences: new entrants, biggest riser, anything resolved or gone quiet>

Top issues
1. <Issue> - <Category>, score <S>, <M> mentions (<+/-delta> vs last week), first seen <date>
   <example link>
2. ...

Full log and ranking: <sheet link, or "attached" with weekly-rank.csv for csv storage>
```

**Slack:** the same content condensed. Headline line, the "what changed" sentence, the top 3 as numbered lines with one link each, then `Full ranking: <sheet link>`. Reply in the thread with ranks 4 to N so the channel stays readable.

**Quiet week:** `No product issues surfaced in the week ending <date> (<total> mentions, all non-product).`
