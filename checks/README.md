# Checks

These scripts run on every pull request to this repository (`.github/workflows/checks.yml`). They read the files in this repository and nothing else: no secrets, no tokens, no access to any private repository, and the workflow has read-only permission.

- `validate.py`: schema, required fields, link form, dates, the free-price rule, duplicates, image registry, forbidden text.
- `pr_checks.py`: expired events, source links and checked dates on every record, freshness.
- `browser.py`: loads each page view in a headless browser at desktop and phone width against the files in the pull request.

A green result means these checks passed. It does not mean a person has confirmed that each linked page still says what the listing says.
