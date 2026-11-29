---
name: candidate-market-fit
description: Run a three-step candidate-market fit exercise for a job seeker (brain dump, recruiter-data analysis from email and LinkedIn, convergence) and produce one specific "spear, not a net" statement plus a convergence document. Use when someone wants to work out which roles to target, analyze their recruiter outreach and interview history, or write a candidate-market fit statement.
---

# Candidate-market fit

Candidate-market fit is Phyl Terry's idea (from *Never Search Alone*): before searching, write one specific sentence describing the role you are the best fit for. A spear, not a net. This skill runs it in three steps and pairs with the local web app in `app/` of this repository.

Work in this order. Keep Step 1 and Step 2 apart until Step 1 is written down, so the recruiter data doesn't shape what the person says they want.

## Step 1: Brain dump (aspirational fit)

Interview the person with the questions below, a few at a time, in plain language. Push for examples from two different jobs for anything they claim as a strength. Record their words; don't polish them yet.

1. Where do you spike? The one or two things you do better than most peers.
2. What work gives you energy? Zero-to-one, scaling, optimizing, managing, hands-on building.
3. What drains you or has gone badly, and why?
4. Where do you need help?
5. What environment do you need: agency, pace, manager, how decisions get made?
6. Company stage and size: startup, growth stage (which series), late-stage, public, big tech. Any growth-rate floor?
7. Domains and problem spaces you want.
8. Level and role shape: IC or manager, title range, scope.
9. Constraints: location, hours, compensation floor, view of equity, timing.
10. Example companies or teams that excite them, and why.

Then draft:
- **Two to four archetypes**: short names plus one line each on level, scope and company type.
- **Statements**, one sentence each: *a [level] [role] role [doing what] at a [company type and stage]*. Usually one for inbound (what recruiters should find them for) and one for outbound (what they will go after through introductions). Each must name a level and a company type or stage, stay under 35 words, and avoid lists of alternatives.

Show the drafts and iterate until the person approves them. Only then move on.

## Step 2: Market data (recruiter fit)

Collect every recruiter approach and interview process from the last four years (or the period the person names).

**Email.** If a Gmail or other mail connector is available, search it. Useful queries, adjusted to the mail tool's syntax:
- `(recruiter OR "talent partner" OR sourcer OR "executive search") newer_than:4y`
- `(interview OR "next steps" OR "final round" OR onsite OR "hiring manager") newer_than:4y`
- `(offer OR "offer letter" OR "compensation") newer_than:4y`
- Calendar or scheduling mail: `(calendly OR "interview confirmation" OR "invitation:") newer_than:4y`

Read threads, not just subjects, before deciding how far a process went. Group messages by company and role. For each process, record the furthest stage reached:

| Stage | Meaning |
|---|---|
| 1 | Recruiter conversation |
| 2 | First interviews (hiring manager screen, first round) |
| 3 | Mid-loop (case, take-home, panel) |
| 4 | Final round |
| 5 | Offer |

**LinkedIn.** Ask for the LinkedIn data export (Settings → Data privacy → Get a copy of your data). The person can load it straight into the web app, which flags likely recruiter approaches. If you analyze it yourself, `messages.csv` has one row per message with `CONVERSATION ID`, `FROM`, `TO`, `DATE`, `SUBJECT`, `CONTENT`; inbound conversations are ones where the first sender is not the person.

**Output.** Return the processes as JSON the web app can import (paste into Step 2 → "Email and other outreach"):

```json
{
  "processes": [
    {
      "company": "Acme",
      "role": "Director of Product, Growth",
      "date": "2025-03",
      "source": "search firm",
      "channel": "inbound",
      "stage": 4,
      "outcome": "Rejected after final case",
      "archetype": "Growth leader, late-stage",
      "notes": "Thread: subject or link"
    }
  ]
}
```

`channel` is `inbound` when the company or a recruiter approached the person and `outbound` when the person applied or asked for an introduction. `archetype` must match an archetype name from Step 1, or be left empty.

Be honest about what you could not see: phone calls, texts and other inboxes. Say how many processes you confirmed by reading a thread versus inferred from subjects.

**Scoring.** Per archetype: affinity = 100 × weighted mix of offer rate, share reaching final round or offer, and average stage ÷ 5. Default weights are 0.5, 0.3 and 0.2. Ask whether offers came from easier interview formats; if so, lower the offer weight. Show the score for the last four years, two years and twelve months, and say what changed between them.

## Step 3: Convergence

Compare Step 1 (what they want) with Step 2 (what the market pulls them toward). Then build a ranked table with one row per archetype:

| Rank | Archetype | Examples | Recruiter signal | Inbound or outbound, and why | Reasons not to |
|---|---|---|---|---|---|

- **Rank** by where the person wants to go, not by score.
- **Examples** are named target companies.
- **Recruiter signal** is High, Medium or Low, with the counts behind it (pitches, processes, finals or offers).
- **Inbound** archetypes have to be visible on the LinkedIn profile, because recruiters and search firms source them. **Outbound** archetypes need introductions and work shown up front.
- **Reasons not to** are the person's honest objections: compensation, equity, culture, level.

Write a short delta section: where aspiration and market agree, where they diverge, and what that means for how they spend their time. Finish with the final statement or statements.

Produce the document from `templates/cmf-template.md`. If the person uses Google Docs and a Docs connector is available, create the document there with one tab or heading per step; otherwise produce it in whatever document format the session supports. Include an appendix with every process: date, company, role, source, channel, stage reached, outcome and archetype.

## Rules

- Treat inbox and LinkedIn contents as private. Don't quote message bodies in the final document beyond what's needed to identify a process.
- Don't invent stages or outcomes. If a thread doesn't say, mark the stage as the last one you can confirm.
- Name the person's real titles. If a target title differs from their official one, say so.
