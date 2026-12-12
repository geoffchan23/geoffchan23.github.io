# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands
- This is a static Jekyll site without build tools
- To test locally: `jekyll serve`
- View locally at: `http://localhost:4000`

## Code Style Guidelines
- HTML: Use semantic HTML5 elements (header, main, section)
- CSS: 
  - Use Libre Baskerville as primary font
  - Maintain minimal design with consistent spacing
  - Use flexbox for layouts
  - Color scheme: light background (#f9f9f9), dark text (#333)
  - Consistent border-radius (5-5.5px)
- Naming: Use hyphenated class names
- Structure: Follow Jekyll conventions with _layouts directory
- Links: Use relative paths for internal links

## Adding a New Art Post

When the user asks to add a new art post, follow the format documented in `_art/README.md`.

1. **Ask for:** title, image file(s) (path or drag-drop), and optional caption/thoughts
2. **Create image folder:** `art/images/YYYY-MM-DD-slug/` and copy images as `01.png`, `02.png`, etc.
3. **Create post file:** `_art/YYYY-MM-DD-slug.md` with front matter (title, date, images list) and caption body
4. **Commit and push** so it auto-deploys to GitHub Pages

## /tokens Page (Auto-Generated Data)

- `data/usage.json` is auto-generated and committed hourly by `claude-token-publisher`. Do not edit manually.
- That project lives at `~/.local/share/claude-token-publisher` (symlinked into `~/Desktop/Work/Personal`) and runs from the launchd agent `com.geoffchan.token-publisher`. It pushes from its own clone of this repo, so these commits land on `origin/main` without touching your working copy — `git pull` to pick them up.
- It replaced the publisher inside the old MacBook's `smart-home` agent, which is now disabled. Only one machine may publish: `usage.json` is rebuilt all-time from whichever machine's local Claude Code JSONL, so two publishers would overwrite each other.
- The commits appear in git history as `data: update usage stats` with author `Geoff Chan <geoffchan23@gmail.com>` (the publisher uses a path-scoped commit so only `data/usage.json` is included).
- Page lives at `tokens.html` (serves at `/tokens`). Styles in `tokens.css`. Renderer in `tokens.js` (uses Chart.js v4 + chartjs-plugin-zoom via CDN).
- If the agent is down, `data/usage.json` becomes stale but the page still renders the most recent snapshot.

## /conferences Page (Agent-Maintained)

- `data/conferences.json` is maintained by the skill at `.claude/skills/maintaining-conference-calendar/SKILL.md`. A human can also hand-edit entries; mark those with `"source": "manual"`.
- Page lives at `conferences.html` (serves at `/conferences`). Styles in `conferences.css`. Renderer in `conferences.js`.
- Logos (optional) live under `conferences/logos/` and are referenced by relative path in each entry's `logo` field.
- Agent updates should be committed with `data: update conference calendar`.

## Katara's Study Games and Tests (rules for every new one)

These apply to every study game or practice test made for Katara (katara-kitchen/, katara-study/, and claude.ai artifacts whose source lives under katara-study/, e.g. french-saisons/, drawing-test/):

- **Resume always works.** Save all in-progress state (current screen, round/question, answers typed so far, the feedback being shown, last marked results) on every change, in localStorage, plus `window.claude.hot.snapshot` on claude.ai pages. A refresh, an accidental Back, or closing the tab must put her back exactly where she was.
- **Back button stays inside the game.** Each screen is a `#hash`; Back moves between screens, never loses work, and closes an open viewer/overlay first.
- **Starting over is deliberate.** Every game/quiz has a visible "start a new round / clear my answers" control with an in-page confirmation. Never use `confirm()`/`alert()`: they are ignored inside claude.ai artifacts.
- **Every answer cites its source.** Each question/answer shows a link like "Pratique 2, p. 12, #4" or "Vocab list, line 6" naming the exact page and line/number of her own worksheet. Tapping it opens the photo of that page with the line highlighted, plus a readable close-up of the line. Ship the page photos with the game (taken from the images the user attached). Questions we wrote ourselves say so and link to where the word comes from. If her sheet has an uncorrected mistake, the viewer says so.
- **Same format as her test.** Match the question formats on the pages the user shares; use exact definitions from the sheet, but fix real errors and tell the user which ones were fixed.
- **No giveaways.** Nothing on screen before she answers may reveal the answer (distractor choice, English hints, page links, etc.). Source links appear only after answering or in the marked results.
- **Full testing is the baseline.** Real taps in WebKit (Safari engine) on iPhone 13, iPhone SE, iPad portrait and landscape, plus Chromium on an Android phone: perfect / all-wrong / mixed / blank runs must score correctly; refresh, Back/Forward and start-over must be tested; check that nothing is cut off, off-screen, overlapping or scrolling sideways, and look at the screenshots. See `katara-study/french-saisons/test/e2e.cjs` for the pattern.
