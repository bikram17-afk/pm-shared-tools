# Product Signal Triage

An agent skill (standard `SKILL.md` format, usable in any AI assistant or agent harness that supports skills) that turns public mentions of your company into a weekly stack rank of real product problems, delivered by email and Slack.

Most brand mentions are noise. This skill reads them, keeps only the ones a product team can act on (bugs and feature requests), logs them to a sheet, and once a week ranks the top problems by severity, volume and trend.

## What it does

- **Daily triage**: collects new mentions, classifies each as Bug, Feature Request or Other, assigns severity, logs to a tracking sheet, and alerts on product issues
- **Weekly stack rank**: groups issues, scores them, and sends the top N to email and a Slack channel
- **Company name lookup, no connector needed**: the wizard suggests matching companies as you type, and a bundled script does the same from chat. Both use Wikidata's free public API (no key, no account). Web search and ZoomInfo are optional fallbacks for companies it doesn't list
- **Value first**: name a company and get a stack rank of its product problems, by source, before any setup. Refine the priority rule, then choose email or Slack delivery only if the results are useful
- **Jira or Linear loop**: once you opt in, it asks for your team structure, logs every product problem as one ticket with priority set by severity, and assigns the High severity ones to the area's PM. Roles and routing are configurable (any role names, any role for High or Low). It updates tickets as new mentions arrive and reads ticket status back into the ranking
- **Self-serve wizard**: pick the company, copy a first-scan prompt, and optionally continue to priority rule, mention source, folder, Slack and delivery

Works for any company. Mentions can come from an alert or digest email from any listening tool, a web search the assistant runs itself, or a file you export. Nothing company-specific lives in the skill; settings and the tracking log are stored in your own space: a Google Sheet in a Drive folder, or plain CSV files in a local or shared folder.

## How it works

1. Download the skill from this repo
2. Open it in your assistant (any harness that supports `SKILL.md` skills)
3. It asks four questions: company, product, what to run, and which sources (defaults for digital products: Reddit and App Store reviews)
4. It runs locally in your assistant session and shows the product problems stack-ranked, by source

No account, API key or connector is needed for that. If web search can't reach a source (common for Reddit and app store reviews), the skill has the assistant open it in a browser or with computer use, asking for permission first if that isn't already allowed. Email, Slack and scheduling are offered afterwards, only if the results are useful.

## Get started

1. Download `product-signal-triage.skill` from this repo (or zip the `product-signal-triage/` folder) and add it to your assistant as a skill.
2. Open [`product-signal-triage/assets/setup-wizard.html`](product-signal-triage/assets/setup-wizard.html) in a browser, or just tell your assistant "set up signal triage" and it will hand you the wizard.
3. Paste the first-scan prompt into your assistant and look at the results. If they're useful, finish the wizard and paste the settings block: the assistant creates the log, checks each connection, and offers to schedule the runs.

Or skip the wizard entirely: say "what are users complaining about at <company>?" and follow the prompts.

Once recurring: "triage mentions" for a daily run, "weekly product signal" for the stack rank.

## What your assistant needs access to

| For | Integration |
|-----|-----------|
| Config and tracking log | Google Drive, or just file access to a local or shared folder (CSV option) |
| Email summaries (and email-digest input) | Email, such as Gmail |
| Slack posts (optional) | Slack |
| Tickets (optional) | Jira or Linear; without one you get an import-ready CSV |
| Company lookup | Nothing: built in. ZoomInfo or web search are optional fallbacks |

Without Slack connected, the assistant gives you the Slack message as text to paste.

## Scoring

`score = (High mentions x 3) + (Low mentions x 1) + 2 if seen in an earlier week + 2 if up versus last week`

Every weight is adjustable, in the wizard or by telling the assistant.

## Layout

```
product-signal-triage/
├── SKILL.md                    workflow: setup, daily triage, weekly rank
├── scripts/
│   └── company_lookup.py       keyless company name lookup
├── assets/
│   ├── setup-wizard.html       self-serve setup UI
│   └── *.csv                   sheet header templates
└── references/
    ├── config.md               config fields
    ├── sources.md              default source list by product type
    ├── setup.md                folder, sheet, Slack and schedule setup
    ├── ticketing.md            Jira/Linear loop: team structure, priority, assignment
    ├── sheet-schema.md         tracking sheet columns
    └── message-formats.md      email and Slack formats
```

## License

MIT. See [LICENSE](../LICENSE).
