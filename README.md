# PM shared tools

Reusable skills and small tools for product managers working with AI assistants. Everything here is generic: personal and company context has been stripped out, so you can fork it and use it as is.

## Tools

| Tool | What it does | Start here |
|------|--------------|------------|
| [product-signal-triage](product-signal-triage/) | Turns public mentions of any company into a stack rank of real product problems. Name a company, get bugs and feature requests ranked by source, then optionally deliver by email or Slack and log tickets to Jira or Linear. | Download [`product-signal-triage.skill`](product-signal-triage/product-signal-triage.skill) and open it in your assistant |
| [candidate-market-fit](candidate-market-fit/) | Works out which job you should go after, from your own judgment and your actual recruiter history, ending in one specific target statement. A local web app plus a skill. | Open [`app/index.html`](candidate-market-fit/app/index.html), or add the skill in [`skill/`](candidate-market-fit/skill/) |

Each tool's folder has its own README with setup and details.

## Using a skill

A skill is a folder with a `SKILL.md` file of instructions, plus any scripts and templates it needs. Add the folder (or the packaged `.skill` file, where one is provided) to an assistant or agent harness that supports skills, then ask for what the skill does in plain words.

## What goes in this repo

Only tools that work for anyone. Before adding one, check [SHARING-CHECKLIST.md](SHARING-CHECKLIST.md).

## License

MIT. See [LICENSE](LICENSE).
