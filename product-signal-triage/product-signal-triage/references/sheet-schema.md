# Tracking sheet schema

One spreadsheet with three tabs, or with `storage: csv` three files with the same columns: `mentions-log.csv`, `daily-summary.csv`, `weekly-rank.csv`. Header templates are in `assets/*.csv`.

## Mentions Log

| Column | Content |
|--------|---------|
| A Date | Date of the mention, YYYY-MM-DD |
| B Source | Platform (X, Reddit r/name, Bluesky, App Store review, forum...) |
| C Author | Username, or "Anonymous" |
| D Mention Summary | One line on what was said |
| E Category | Bug, Feature Request, or Other |
| F Sub-Category | Product surface for product issues (Search, Checkout...); theme for Other (Business interaction, Cultural reference, News) |
| G Severity | High, Low, or "-" for Other |
| H Source URL | Link to the original post; used for de-duplication |
| I Issue Key | Stable slug for the underlying problem, e.g. `search-no-results`; blank for Other |
| J Frequency | Total mentions logged so far for this Issue Key, at the time of logging |

## Issues

One row per Issue Key; the join between the log and the tracker. Used only when ticketing is on. File form: `issues.csv`.

Issue Key, Issue, Category, Sub-Category, Severity, Owner, Ticket ID, Ticket URL, Ticket Status (`drafted` when no tracker integration was available), First Seen, Last Seen, Total Mentions.

## Daily Summary

One row per date: Date, Total Mentions, Bugs, Feature Requests, Other, High Severity. Update the row if the date already exists.

## Weekly Rank

One block per week, newest on top: Week Ending, Rank, Issue Key, Issue, Category, Score, Mentions This Week, Change vs Last Week, First Seen, Example URLs.
