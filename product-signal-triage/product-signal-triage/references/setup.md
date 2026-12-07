# Setup walkthrough

Setup happens **after** the user has seen a first ranking and said they want it forwarded or recurring (SKILL.md, First run, step 4). The only part of this file used before that is "Confirm the company name". Don't walk a new user through the rest up front.

Goal once they opt in: get to a working config, log, delivery (email, Slack or both) and schedule, asking only for what they said yes to.

## 1. Collect the settings

Offer the wizard first: send or render `assets/setup-wizard.html`. It is a single self-contained page whose first two screens produce a "run a first scan" prompt, and whose later screens (priority rule, mention source, folder, Slack, delivery) end with a config block and a "copy for assistant" button. The user pastes the result back into the chat.

If the user prefers chat, ask the same things in small batches:

1. Company: already confirmed during the first run; carry it over with the priority rule they settled on
2. Mention source: an alert or digest email (subject-line phrase, any fixed sender), a web search the assistant runs, or a file they export
3. Folder: Drive folder name, and whether a tracking sheet already exists
4. Slack: on or off, which channel
5. Delivery, asked last and only for the channels they chose: email recipients, Slack channel, when to alert, weekly day and time, how many issues to rank

## 2. Confirm the company name

People mistype company names, and many names are shared by unrelated companies. A wrong or ambiguous name means every later search and classification is off, so resolve it before creating anything.

If the config already says `company_verified: yes` (the user picked a match in the wizard's built-in lookup), read the name and website back for a quick confirmation and skip to step 4 to fill in aliases.

1. Otherwise look the typed name up, using `company_domain` as a hint if given. Try these in order and stop at the first that returns candidates:
   - **Bundled lookup (no connector or key needed):** run `python scripts/company_lookup.py "<name>"`. It queries Wikidata's public API and returns candidates with official name, description, website and aliases. Exit code 2 means this environment has no network path to it; move on.
   - **`zoominfo`**, if `company_lookup` says so and a ZoomInfo integration is available in this session.
   - **Web search** for the name plus "official site".
2. Show up to three candidate matches in a small table: official name, website, one-line description, headquarters. Ask the user to pick one, or say "none of these".
3. Never silently replace what the user typed. If the lookup suggests a different spelling ("Acmee" vs "Acme"), show both and let them choose.
4. On confirmation, write to the config: `company` (official name), `company_domain`, `company_aliases` (other names people use in posts: short name, app name, ticker, main social handle, common misspelling), and `company_verified: yes`.
5. If the name is shared with other well-known entities, note the lookalikes in `company_not` (for example another company, a place, or a common word) so triage can discard those mentions.
6. If nothing matches (new or very small company), keep what the user typed, ask for the website, and set `company_verified: user-confirmed`.

## 3. Folder setup

Follow `storage` in the config.

**`csv` (local or shared folder):**

1. Check that `storage_folder` exists and is writable from this session; create it if missing. If this session can't reach that path at all, say so and ask for a folder it can reach, or offer the Google Sheet option.
2. Copy the three header templates from `assets/` into it as `mentions-log.csv`, `daily-summary.csv` and `weekly-rank.csv`. If any already exist, keep them and check their header rows against `references/sheet-schema.md` instead of overwriting.
3. Write the config block to `signal-triage-config.txt` in the same folder.

With either storage type, if the config has a `tracker`, also create the Issues tab or `issues.csv` (template in `assets/`), which links each problem to its ticket and owner.
4. If teammates will read the files, remind the user the folder needs to be somewhere shared or synced.

**`google-sheet` (Drive folder):**

1. Search Drive for the folder name. Create it if missing.
2. Tracking sheet: if `tracking_sheet_url` is blank, create a spreadsheet named `<Company> Product Signal Log` in the folder with the three tabs and header rows from `references/sheet-schema.md`. The CSV files in `assets/` hold the headers if the integration creates sheets from files. If the integration can only create one tab per file, create three separate sheets with those names in the same folder and note that in the config.
3. If the user gave an existing sheet, read its header row and map their columns to the schema; add missing columns rather than reordering theirs.
4. Create the `signal-triage-config` document in the folder with the config block, and write the sheet URL into `tracking_sheet_url`.
5. If Drive refuses to create or edit something, tell the user exactly which item to create by hand (name and location) and continue once they confirm.

## 4. Slack setup

Only if `slack_enabled: yes`.

1. Check whether a Slack integration is available in this session. If it is not, tell the user Slack needs to be connected in their assistant's connection settings with permission to post messages (a workspace admin may need to approve it), and point them to their assistant's own documentation for the exact steps.
2. Look up the channel from the config. If it does not exist, ask the user to create it or pick another; a dedicated channel such as `#product-signal` keeps the weekly rank easy to find.
3. Whoever the integration posts as (the connected user or a bot) must be a member of the channel. For a private channel they need to have been invited.
4. With the user's okay, post one short test message ("Product signal triage is set up; weekly rank arrives Mondays") to confirm posting works.
5. If Slack can't be connected today, set `slack_enabled: no`, keep the channel name in the config, and give Slack messages as paste-ready text until it is.

## 5. Verify

Do one harmless check per connection and report a short status table:

| Check | How |
|-------|-----|
| Company | `company_verified` is `yes` or `user-confirmed` |
| Input works | `email`: search with `email_subject` and show the newest match. `web-search`: run one search and show two results. `file`: confirm the column mapping on a sample |
| Log readable and writable | Read the Mentions Log header row (sheet tab or `mentions-log.csv`) |
| Slack reachable | Channel lookup succeeded (and test post, if approved) |
| Recipients | Read the list back for confirmation |

If no digest email is found, the usual causes are: it goes to a different inbox or a group alias, the subject phrase is slightly different, or it has not been sent yet. Ask the user to forward one so the search terms can be matched to it, or offer `web-search` as the input instead.

## 6. Schedule

If a scheduling tool is available, offer two scheduled tasks: daily triage (for `email`, shortly after the digest usually arrives), and the weekly rank on `weekly_day` at `weekly_time`. Scheduled runs happen with nobody watching, so they only send messages if `auto_send: yes`; otherwise they log to the sheet and leave drafts for review. Say which of the two the user is getting.
