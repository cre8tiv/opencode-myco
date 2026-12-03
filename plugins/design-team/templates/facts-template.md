# Facts template

This becomes `<packages_dir>/<slug>/facts.md`: the external facts the design rests on, each stated once with its source. The product lead writes it during grounding and keeps it current; every other document links to a heading here instead of restating the fact. Replace guidance with content, and drop a section that has nothing in it.

An external fact is something the team doesn't decide: a vendor's API, a retention window, a measured volume, the behavior of a tool another team owns. Decisions go in the PRD's decision log, and anything the code already records (versions, schemas, line numbers) stays in the code.

---

```markdown
| | |
| --- | --- |
| **Status** | Current as of <date> |
| **Owner** | product-lead |
| **Last updated** | <date> |
```

## External APIs

Per API the work depends on: base URL, authentication, each endpoint used (method, path, what it returns), limits (page size, rate), and the error codes the design handles. Link the documentation, and say whether each item is *authoritative* (published contract) or *internal*, as `knowledge.md` classifies its source.

## Retention

How long each external system keeps the data the design reads, and what happens after.

## Data volumes

Measured, not estimated where possible: rows per day, file sizes, peak rates. Name the sample each number came from and when it was taken.

## External tools and formats

Tools, libraries and file formats owned elsewhere that the design uses unchanged: what each is, its version, how it's invoked, and what it can't do.

## Configuration

Every environment variable or setting the deliverable reads: name, meaning, required or optional, and default.

## Sources

Every document, sample or system each fact above came from, with a link or path.
