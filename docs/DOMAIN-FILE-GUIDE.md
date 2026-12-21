# Writing a domain file

The Idea Generator knows nothing about any industry by itself. Everything it spins comes from a **domain file**: one JSON file that describes a business domain as a set of categories (the reels) and the conditions each one can land on. Swap the file and the same machine generates ideas for education, healthcare, retail, logistics, local government or anything else.

Domain files often contain confidential thinking (markets, priorities, customers, internal assets), so they are **not committed**. The repository ships only this guide, a JSON Schema ([`domain-file.schema.json`](domain-file.schema.json)) and a small fictional example ([`../examples/healthcare.json`](../examples/healthcare.json)).

## How the machine uses the file

1. Each **category** becomes one reel. The reel shows its `reelLabel` and an icon.
2. A spin lands each reel on one **condition** from that category, chosen at random (optionally weighted).
3. The line-up of conditions, plus the wording in `meta.domain`, is sent to Claude, which writes a handful of ideas that must satisfy **all** of the conditions at once.
4. Each idea can be expanded into a proof-of-concept brief.

So a good domain file is a set of independent dimensions that, combined at random, force fresh and specific ideas.

## Where to put the file

The page looks for a domain file in this order:

1. `?data=<path or URL>` in the address bar, for example `http://localhost:8000/?data=data/retail.json`
2. `idea-generator-data.json` next to `index.html`

If neither loads, it shows a file picker and a button to try the bundled example. You can switch files at any time with **Domain file** under the Spin button.

`.gitignore` already excludes `idea-generator-data.json`, anything in a `data/` folder, and any file ending in `.private.json`. Keep your domain files in one of those places.

## Minimal file

Only `categories`, each category's `name` and `conditions`, and each condition's `label` are required:

```json
{
  "categories": [
    {
      "name": "Customer",
      "conditions": [
        {"label": "First-time buyer"},
        {"label": "Small business owner"}
      ]
    },
    {
      "name": "Channel",
      "conditions": [
        {"label": "Mobile app"},
        {"label": "In store"}
      ]
    }
  ]
}
```

That works, but the fuller structure below gives much better ideas.

## Full structure

```jsonc
{
  "meta": {
    "name": "Idea Generator: retail banking",   // for your own reference
    "version": "1.0.0",
    "description": "What this file covers and who wrote it.",

    "domain": {                                  // all optional
      "title": "Retail Banking Idea Generator", // heading and browser tab
      "tagline": "Eight reels. One spin, five ideas for everyday banking.",
      "subject": "digital retail banking",      // "ideas for ___"
      "organisation": "Example Bank",           // who the ideas are for; leave out for a generic machine
      "ideaRole": "an innovation strategist for {{organisation}}",
      "briefRole": "a product lead at {{organisation}}",
      "assetsLabel": "Example Bank assets",     // label for the assets field on each idea
      "language": "British English",
      "context": "One or two sentences of background Claude should always know."
    },

    "usage": {
      "ideasPerSpin": 5,                         // 1 to 10, default 5
      "promptTemplate": "..."                    // optional, see below
    }
  },

  "categories": [
    {
      "id": "customer",                          // lower case, unique; generated if missing
      "name": "Customer segment",                // full name, shown on hover
      "reelLabel": "Customer",                   // 1 to 2 words, shown above the reel
      "description": "Who the product is mainly for.",
      "icon": "person",                          // see the icon list below
      "defaultWeight": 1,                        // weight for conditions that do not set one
      "conditions": [
        {
          "id": "customer.first-time-buyer",
          "label": "First-time buyer",           // shown on the reel; keep it short
          "detail": "Saving for a first home, wary of debt.", // sent to Claude, not shown
          "weight": 2,                           // twice as likely as a weight-1 condition
          "tags": ["consumer"]                   // free-form, for your own use
        }
      ]
    }
  ]
}
```

(The comments are for reading only. JSON files cannot contain comments.)

### `meta.domain` fields

| Field | Used for | Default |
| --- | --- | --- |
| `title` | Heading on the machine and the browser tab | `Idea Generator` |
| `tagline` | Line under the heading | "N reels of conditions. One spin, 5 ideas for *subject*." |
| `subject` | What the ideas are for, used in every prompt | `meta.name`, then "new products" |
| `organisation` | Named in the prompts and the default roles | none |
| `ideaRole` | Who Claude plays when writing ideas | "an innovation strategist (for *organisation*)" |
| `briefRole` | Who Claude plays when writing a brief | "a product lead (at *organisation*)" |
| `assetsLabel` | Label for the assets each idea builds on | "*organisation* assets", or "Assets to build on" |
| `language` | Language and spelling of the output | `British English` |
| `context` | Background added to every prompt | none |

`{{organisation}}` in `tagline`, `ideaRole`, `briefRole` and `context` is replaced with the organisation's name.

### Icons

Set `icon` on a category to one of: `cap`, `globe`, `coin`, `target`, `person`, `people`, `shop`, `book`, `compass`, `chip`, `tag`, `scales`, `board`, `clock`, `bars`, `chart`, `heart`, `shield`, `building`, `gear`, `leaf`, `sparkle`. Without one, reels take icons from that list in turn.

### Custom prompt (`meta.usage.promptTemplate`)

Leave this out and the built-in prompt is used, which works for any domain. Set it when you want full control of the ideas prompt. It can use:

- `{{#each lineup}}...{{/each}}`: replaced with the line-up, one line per reel, as `- Reel label: Condition label (detail)`
- `{{ideasPerSpin}}`, `{{subject}}`, `{{organisation}}`, `{{ideaRole}}`, `{{language}}`

The app always appends the output format (a JSON array of ideas with `title`, `oneLiner`, `howItWorks`, `whyItSells`, `assets`, `risks` and `pocScope`) and the DEMO READY rules, so the template only needs the framing.

## Designing good categories

- **Aim for 6 to 16 categories.** Fewer gives vague ideas; more makes line-ups contradictory. The reels sit four to a row.
- **Make categories independent.** Any condition in one should be combinable with any condition in another. If two categories always move together, merge them.
- **Cover the shape of a business decision.** Most domains need some of: who it is for, the need or job to be done, where or when it happens, how it is delivered, the technology, the business model, a regulation or constraint, how success is measured, and a wildcard.
- **Write 6 to 25 conditions per category.** Each should be concrete enough to change the idea. "Mobile" is weak; "SMS only, any phone" is strong.
- **Keep labels short** (under about 40 characters) so they fit on the reel, and put the nuance in `detail`, which Claude reads.
- **Use weights sparingly** to favour the conditions that matter most to you now, rather than deleting the rest.
- **Add a wildcard category** of odd constraints ("Must work without a screen", "Built for one person first") to push ideas out of the obvious.

## Getting Claude to draft a file

Paste this into Claude, fill in the brackets, and review what comes back:

> Write a domain file for the Idea Generator for [domain, organisation, goals]. Follow docs/DOMAIN-FILE-GUIDE.md and docs/domain-file.schema.json from github.com/focambridge/English_education_poc_idea_generator (paste them in if Claude cannot open links). Give 8 to 12 independent categories with 8 to 15 concrete conditions each, short labels, one-sentence details, an icon per category, and a `meta.domain` block. Return only the JSON.

Save the result as `idea-generator-data.json` (or under `data/`) so it stays out of git.

## Checking a file

- Load it in the page: if something required is missing, the status line says what and where.
- For a stricter check, validate against [`domain-file.schema.json`](domain-file.schema.json), for example in VS Code by adding `"$schema": "./docs/domain-file.schema.json"` at the top of the file, or with `npx ajv-cli validate --spec=draft2020 -s docs/domain-file.schema.json -d idea-generator-data.json`.
