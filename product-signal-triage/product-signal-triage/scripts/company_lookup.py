#!/usr/bin/env python3
"""Look up a company name without any connector or API key.

Uses Wikidata's public search API (free, keyless, CC0 data) to turn a typed
name into candidate matches with official name, description and website.

Usage:
    python company_lookup.py "Acme"            # up to 5 candidates as JSON
    python company_lookup.py "Acme" --limit 3

Output: JSON list of {"id", "name", "description", "website", "aliases"}.
An empty list means no match (new or small company): keep what the user typed.
Exit code 2 means the lookup service could not be reached.
"""
import argparse
import json
import sys
import urllib.parse
import urllib.request

API = "https://www.wikidata.org/w/api.php"
UA = "product-signal-triage-skill/1.0 (company name lookup)"


def call(params):
    params = dict(params, format="json")
    req = urllib.request.Request(API + "?" + urllib.parse.urlencode(params), headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.load(resp)


def clean_domain(url):
    host = urllib.parse.urlparse(url).netloc or url
    return host.lower().removeprefix("www.")


def lookup(name, limit=5):
    found = call({"action": "wbsearchentities", "search": name, "language": "en",
                  "uselang": "en", "type": "item", "limit": limit}).get("search", [])
    if not found:
        return []
    ids = "|".join(item["id"] for item in found)
    entities = call({"action": "wbgetentities", "ids": ids, "languages": "en",
                     "props": "claims|aliases"}).get("entities", {})
    out = []
    for item in found:
        ent = entities.get(item["id"], {})
        website = ""
        for claim in ent.get("claims", {}).get("P856", []):  # P856 = official website
            value = claim.get("mainsnak", {}).get("datavalue", {}).get("value")
            if value:
                website = clean_domain(value)
                break
        aliases = [a["value"] for a in ent.get("aliases", {}).get("en", [])][:6]
        out.append({"id": item["id"], "name": item.get("label", ""),
                    "description": item.get("description", ""),
                    "website": website, "aliases": aliases})
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("name")
    ap.add_argument("--limit", type=int, default=5)
    args = ap.parse_args()
    try:
        print(json.dumps(lookup(args.name, args.limit), indent=2, ensure_ascii=False))
    except OSError as err:  # network unreachable, timeout, HTTP error
        print(json.dumps({"error": "lookup service unreachable", "detail": str(err)}))
        sys.exit(2)


if __name__ == "__main__":
    main()
