# Source list

Where the scan looks. Offer the defaults for the product type and let the user add or remove.

## Digital products (apps, websites, software, online services)

| Source | Default | What it's good for | How to search |
|--------|---------|--------------------|---------------|
| Reddit | yes | Detailed bug reports and feature wishes, especially the product's own subreddit | Company or product name plus problem words; check for a dedicated subreddit first |
| Apple App Store reviews | yes | High-volume, recent, tied to app versions | Recent low-star reviews of the product's app |
| Google Play reviews | no | Same as App Store, for Android | Recent low-star reviews |
| X | no | Fast-moving outage and breakage complaints | Name plus problem words, recent posts |
| Community or support forum | no | The product's own forum, if it has one | Recent threads in bug and feedback sections |
| Review sites (Trustpilot, G2) | no | Longer-form complaints; skews to service over product | Recent reviews |

Skip App Store and Google Play when the product has no mobile app.

## Other products (physical goods, in-person services)

No defaults are tuned for these yet. Use Reddit and the review sites relevant to the category, tell the user which were used, and ask what they would add.

## If a source can't be reached

Reddit threads and app store review pages are often invisible to plain web search. Follow "When a source is blocked" in SKILL.md: open the source with a browser or computer-use tool by default, ask for that access if it isn't allowed, and only then fall back to reporting the source as blocked.

## Adding a source

When the user names a source that isn't listed, use it for this run and save it to `scan_sources` in the config if one exists.
