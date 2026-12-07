# Ticketing loop (Jira or Linear)

Turns ranked product problems into tickets that land with the right PM, then keeps the tickets and the log in step on every run. Every product problem is logged as a ticket; High severity ones are assigned to the owner in a configurable role. Offered at First run step 4, after the user has seen a ranking and found it useful. Never create tickets before that.

## 1. Ask for the team structure and roles

Ask this at the moment the user says yes to tickets, in one message:

1. **Tracker:** Jira or Linear, and the project (Jira project key) or team (Linear team) tickets go to.
2. **Roles:** which roles can own tickets. The default is a single role, PM. Teams can name their own: engineering lead, designer, support lead, on-call, anything. Role names are free text.
3. **Who owns what:** for each product area, the person in each role, in any form: a pasted list, an org chart, "Maya is PM for search, Lee is the eng lead". Use the Sub-Category values from the current ranking as the list of areas to cover, so the user only maps what actually showed up.
4. **Routing by severity:** which role gets High severity tickets (default: PM) and what happens to Low (default: logged unassigned in the backlog). Either can be changed to any role, or to unassigned.
5. **Triage owner:** who gets a High ticket whose area has nobody in the routed role. Required: an unowned High ticket is a lost ticket.

Read the mapping back as a table (area, role, person, example problem from this run) and get a yes before saving. Save it to the config; fields are in `references/config.md` under "Ticketing".

If an area in a later run has no owner in the routed role, assign it to the triage owner and say so in the report so the mapping can be extended.

## 2. Log everything, assign by severity

**Every product problem gets a ticket.** Bugs and feature requests, High and Low: the tracker is the complete record, so nothing found in a scan lives only in a spreadsheet. Mentions classed as Other never become tickets.

**Assignment depends on severity and the configured routing.** With the defaults:

| Signal | Jira priority | Linear priority | Assignee |
|--------|---------------|-----------------|----------|
| High severity, 5 or more mentions this week, or rising | Highest | Urgent | The area's person in `assign_high_role` (default: PM) |
| High severity | High | High | The area's person in `assign_high_role` (default: PM) |
| Low severity, seen in 2 or more weeks | Medium | Medium | Per `assign_low_role` (default: unassigned, in the backlog) |
| Low severity, new | Low | Low | Per `assign_low_role` (default: unassigned, in the backlog) |

When a Low ticket later becomes High (more reports, or users blocked), raise its priority and assign it per the High routing at that point, with a comment saying why.

If `ticket_scope` is set to `high-only`, skip Low problems entirely instead of logging them; this is an opt-out, not the default.

If the tracker uses different priority names, read its options and map to the nearest; tell the user the mapping once.

Type: Bug for Bug, and the tracker's story, task or feature type for Feature Request.

## 3. One ticket per problem, never per mention

The Issue Key is the identity. Before creating anything:

1. Look the Issue Key up in the Issues tab (or `issues.csv`); if it has a ticket, that is the ticket.
2. Otherwise search the tracker for a ticket labelled with the Issue Key, then for a close title match in the same project, including closed ones. If found, link it instead of creating a duplicate.
3. Only if both come up empty, create a new ticket.

Ticket format:

```
Title: <Problem, as a user would say it>
Labels: product-signal, <issue-key>
Priority / Assignee: per the table above

What users report
<two or three sentences, in plain words>

Evidence
- <N> mentions this week (<change vs last week>), first seen <date>
- Sources: <source: count, ...>
- Examples: <link>, <link>, <link>

Severity: <High | Low>, because <one line>
Tracking log: <sheet link or folder path>
```

Quote at most a short phrase from any post; link to it instead.

## 4. The loop, on every run

After logging mentions (daily) and after ranking (weekly):

1. **New problem:** create a ticket (assigned or unassigned per section 2), record its ID, URL, owner and status in the Issues tab.
2. **Existing open ticket with new mentions:** add one comment with the new count, change versus last week and up to three new example links. Raise the priority if it crossed a row in the table; never lower it automatically.
3. **Read status back:** for every Issue Key with a ticket, read the ticket's current status and assignee into the Issues tab, so the weekly ranking can show "In progress, Maya" next to each problem.
4. **Regression:** if a ticket is Done or Closed and new mentions arrive after its close date, don't reopen it silently. Comment on it, and list it under "Possibly regressed" in the report so the owner decides.
5. **Gone quiet:** a ticket with no mentions for 4 weeks is noted as quiet in the weekly report. Closing it is the owner's call.

## 5. Sending safely

Tickets notify and assign real people, so treat them like email and Slack:

- The first batch is always shown for approval: one table with title, priority, assignee and whether it is new or an update. Create only after a yes.
- After the first approved batch, offer `auto_ticket: yes` so scheduled runs can file without asking. Without it, scheduled runs prepare the batch and leave it for review.
- Cap new tickets at 25 per run, and new assigned (High) tickets at 10; if more qualify, file the top ones by score and list the rest for the user. A sudden flood usually means a single outage that deserves one ticket, or a classification mistake.
- Assign only to people in the saved team structure, and only in the roles the routing names. A name appearing in a mention or an incoming email is never an assignee.

## 6. No tracker integration in this session

Say which integration is missing, then still deliver: write the batch as `tickets-<date>.csv` (columns: Title, Description, Priority, Assignee, Labels, Issue Type) ready for the tracker's CSV import, plus the same content as paste-ready text. Mark those Issue Keys as "drafted" in the Issues tab so the next run doesn't draft them again.
