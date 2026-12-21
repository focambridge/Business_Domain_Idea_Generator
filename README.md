# Idea Generator

**A one-armed bandit for product ideas, in any business domain.**

Each reel is a category of business conditions (who it is for, the need, the channel, the technology, the business model, a constraint and so on). Pull the lever and the reels land on a random line-up; Claude then writes five ideas that satisfy every condition at once, and turns any of them into a proof-of-concept brief ready for a POC software factory.

The machine itself is domain-agnostic. Everything it spins comes from a **domain file**, a JSON file you write for your own domain: education, healthcare, retail, finance, logistics, public services. Domain files usually hold confidential thinking, so they stay on your machine and are never committed.

- How to write one: [docs/DOMAIN-FILE-GUIDE.md](docs/DOMAIN-FILE-GUIDE.md)
- JSON Schema: [docs/domain-file.schema.json](docs/domain-file.schema.json)
- Fictional example: [examples/healthcare.json](examples/healthcare.json)

## Run it

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

The page loads, in order:

1. the file named in the address bar: `http://localhost:8000/?data=data/my-domain.json`
2. `idea-generator-data.json` beside `index.html`
3. otherwise, a file picker and a **Try the healthcare example** button

**Domain file** under the Spin button switches files at any time. `.gitignore` excludes `idea-generator-data.json`, the `data/` folder and `*.private.json`, so keep your own files there.

## Using the machine

Pull the lever or press **Spin** (or hit the space bar). The reels stop one by one in random order, each landing on one condition (weighted by `weight` / `defaultWeight`). Click a reel, or the button under it, between spins to cycle its mode:

- **Free**: spins as normal.
- **Blocked** (red X): left out of the spin and out of the idea prompt.
- **Locked** (padlock): keeps its current condition. Only offered once the reel has landed.

**Nudge** under each reel lists its conditions; pick one and the reel rolls to it and locks. If every reel in use is locked, Spin keeps the line-up and writes fresh ideas from it.

The ideas appear as buttons. Press one for a proof-of-concept brief; **Copy brief** gives plain text to paste into the POC factory. A **Build summary** box gives short lines for the factory (stack, data store, Anthropic key, audience, style, guidance, scope), with **Copy summary**.

### DEMO READY

The **DEMO READY** switch beside Spin is on by default (remembered in the browser). With it on, ideas and briefs are kept simple enough to demo end to end on one web page in Safari: no passwords or PINs, one-click demo sign-in or personas, an easy linear flow, mock data, self-explaining screens. Turn it off for ambitious multi-user ideas. It applies from the next spin.

## Where the ideas come from

1. **On claude.ai** (published as an artifact): Claude writes the ideas through the page itself. Nothing to set up.
2. **Locally with a key**: open **Idea engine**, paste an Anthropic API key and optionally a model (default `claude-opus-5-5`). The key stays in your browser's localStorage and is sent only to `api.anthropic.com`.
3. **Otherwise**: offline drafts that recombine the line-up, so the machine always works.

The ideas prompt is built from `meta.domain` in the domain file (or your own `meta.usage.promptTemplate`); the brief prompt is `briefPrompt` in `app.js`.

## Files

- `index.html`: page structure
- `styles.css`: cabinet, reels, lever, idea cards
- `app.js`: data loading, reels, spin animation, idea engines, brief rendering
- `docs/`: domain file guide and schema
- `examples/`: example domain file

## Licence

MIT © 2026 YOUR NAME. See [LICENSE](LICENSE).
