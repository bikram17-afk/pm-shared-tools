# Config reference

The config is a plain-text document named `signal-triage-config` in the user's Drive folder, or `signal-triage-config.txt` in their local or shared folder when `storage` is `csv`. One `key: value` per line. The setup wizard generates it.

```
# product-signal-triage config
company: Acme
company_domain: acme.com
company_aliases: Acme app, @acme, ACME Inc
company_not:
company_lookup: web-search
company_verified: yes
company_match: wikidata:Q12345
product: Acme mobile app and acme.com
product_surfaces: search, checkout, order tracking, notifications
high_signal_sources: r/acme, Acme community forum
scan_sources: reddit, app-store
input_source: email
email_subject: Daily mentions digest
email_extra_terms:
email_sender:
search_terms: not working, broken, bug, issue, wish, please add
storage: google-sheet
drive_folder: Product Signal Triage
tracking_sheet_url:
slack_enabled: yes
slack_channel: #product-signal
email_recipients: pm@acme.com, support-lead@acme.com
instant_alert: high-only
weekly_day: Monday
weekly_time: 09:00
timezone: America/Los_Angeles
top_n: 10
auto_send: no
rank_weight_high: 3
rank_weight_low: 1
rank_bonus_recurring: 2
rank_bonus_rising: 2
rank_focus: bugs-and-requests
rank_notes:
tracker: linear
tracker_project: MOBILE
ticket_scope: all
roles: pm, eng-lead
assign_high_role: pm
assign_low_role: none
auto_ticket: no
owner_search_pm: maya@acme.com
owner_search_eng-lead: lee@acme.com
owner_checkout_pm: dev@acme.com
owner_default: triage-pm@acme.com
```

| Key | Meaning | Default |
|-----|---------|---------|
| `company` | Company or brand name as it appears in mentions | required |
| `company_domain` | Official website; pins down which company is meant | recommended |
| `company_aliases` | Other names people use in posts (short name, app name, handle, ticker) | filled in by the lookup |
| `company_not` | Lookalike entities to ignore (same name, different thing) | optional |
| `company_lookup` | Fallback source if the built-in lookup finds nothing: `web-search` or `zoominfo` | `web-search` |
| `company_match` | Record ID of the matched company from the built-in lookup, e.g. `wikidata:Q12345` | blank if typed by hand |
| `company_verified` | `yes` after the user confirmed a lookup match, `user-confirmed` if no match was found, `no` until checked | `no` |
| `product` | What counts as "the product" (app, site, device) | inferred from the lookup, confirmed by the user |
| `product_surfaces` | Features or areas worth naming in sub-categories | optional |
| `scan_sources` | Sources the web scan covers; defaults by product type in `references/sources.md` | `reddit, app-store` for digital products |
| `high_signal_sources` | Places where mentions are usually about the product itself | optional |
| `input_source` | Where mentions come from: `email` (alert or digest from any tool), `web-search` (the assistant searches), or `file` (pasted or uploaded export) | required |
| `email_subject` | Phrase in the digest email's subject line; main search term | required if `email` |
| `email_extra_terms` | Extra words that appear in the email body, to narrow the search | optional |
| `email_sender` | Set only if digests always come from one address | blank = any sender |
| `search_terms` | Problem words paired with the company name | used by `web-search` |
| `storage` | Where the config and log live: `google-sheet` or `csv` | `google-sheet` |
| `storage_folder` | Local or shared folder path for the CSV files and config | required if `csv` |
| `drive_folder` | Drive folder holding the config and tracking sheet | `Product Signal Triage` |
| `tracking_sheet_url` | Filled in by the assistant after creating the sheet, or an existing sheet | blank = create |
| `slack_enabled` | `yes` or `no` | `no` |
| `slack_channel` | Channel for alerts and the weekly rank | required if Slack on |
| `email_recipients` | Comma-separated list; asked only after the user wants results forwarded | blank until then |
| `instant_alert` | `high-only`, `all-product`, or `none` | `high-only` |
| `weekly_day` / `weekly_time` / `timezone` | When the weekly rank runs | Monday 09:00, user's zone |
| `top_n` | How many issues the weekly rank lists | 10 |
| `auto_send` | `yes` = send without asking each time | `no` |

## Priority rule

These control the stack rank. All are optional; the defaults reproduce the standard score.

| Key | Meaning | Default |
|-----|---------|---------|
| `rank_weight_high` | Points per High severity mention | 3 |
| `rank_weight_low` | Points per Low severity mention | 1 |
| `rank_bonus_recurring` | Bonus if the problem was also seen in an earlier week | 2 |
| `rank_bonus_rising` | Bonus if mentions are up versus last week | 2 |
| `rank_focus` | `bugs-and-requests`, `bugs-only`, or `requests-only` | `bugs-and-requests` |
| `rank_notes` | Plain-language adjustments: sources to weight up or ignore, product areas to rank first, things to drop | blank |

Mentions from `high_signal_sources` count double when `rank_notes` doesn't say otherwise.

## Ticketing

Set only after the user opts in to tickets (`references/ticketing.md`).

| Key | Meaning | Default |
|-----|---------|---------|
| `tracker` | `jira`, `linear`, or `none` | `none` |
| `tracker_project` | Jira project key or Linear team | required if a tracker is set |
| `ticket_scope` | `all` = every product problem is logged as a ticket; `high-only` = skip Low | `all` |
| `roles` | Role names that can own tickets; free text, comma separated | `pm` |
| `assign_high_role` | Role that High severity tickets are assigned to, or `none` | `pm` |
| `assign_low_role` | Role that Low severity tickets are assigned to, or `none` for unassigned backlog | `none` |
| `auto_ticket` | `yes` = file and update tickets without asking each run | `no` |
| `owner_<area>_<role>` | Person in that role for that product area; one line per area and role, area names matching Sub-Category values | none |
| `owner_default` | Triage owner for a High ticket whose area has nobody in the routed role | required if a tracker is set |

If a required key is missing, ask the user for it rather than assuming.
