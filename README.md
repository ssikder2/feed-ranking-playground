# Pinboard Feed Lab

A browser playground that builds a personalized home feed of image pins. It
gathers candidate pins, filters them, scores them with clear weighted rules,
and re-ranks the feed so one topic can't take it over. Change a sample user's
interests, followed boards or the rule weights and the feed re-ranks live, with
a short note on every pin explaining why it is where it is.

Inspired by problems in visual discovery and home feed ranking. Not affiliated
with any company; all pins, boards and users are made up.

**Live:** https://ssikder2.github.io/feed-ranking-playground/

## How it works

The feed is built by a small pipeline. Every control change re-runs all of it.

```
 80 pins ──► generate ──► drop seen ──► dedupe ──► score ──► diversify ──► top 24
             (followed     (saved or     (same       (weighted  (max N same
              boards +      hidden,      image,      sum of 4   topic in
              interests)    by image)    keep most   signals)   a row)
                                         saves)
```

1. **Candidate generation** (`js/candidates.js`): a pin is a candidate if it is
   on a board the user follows or its topic is one of their interests. Each
   candidate remembers which source brought it in.
2. **Filtering**: pins the user already saved or hid are removed. The check uses
   the pin's *image*, so a repost of a saved pin is removed too.
3. **Near-duplicate removal**: pins that share an image (reposts on another
   board) are grouped, and only the copy with the most saves is kept.
4. **Scoring** (`js/scoring.js`): each pin gets four signals from 0 to 1:
   - *Topic match*: share of the pin's tags the user likes (topic and sub-tag).
   - *Recency*: 1 for brand new, falling to 0 at 60 days old.
   - *Save count*: saves divided by the most-saved candidate's saves.
   - *Followed creator*: 1 if the user follows any board by that creator.

   `score = Σ weight × signal`, with weights 0–10 set by the sliders. Pins are
   sorted by score (ties go to the newer pin).
5. **Diversity re-rank** (`js/diversity.js`): a greedy pass fills the feed slot
   by slot, taking the highest-scored pin that would not make more than N pins
   of the same topic in a row. If only one topic is left, it takes the best one
   anyway.
6. **Explanations** (`js/explain.js`): each card names its biggest boost, its
   source, and how far the diversity rule moved it. The *Before / after* tab
   shows both orderings side by side with moved pins highlighted.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page layout and controls |
| `styles.css` | Layout, cards, responsive rules |
| `js/data.js` | Made-up topics, boards, ~80 pins, 3 sample users |
| `js/candidates.js` | Generation, seen-filter, near-duplicate removal |
| `js/scoring.js` | Signals and weighted score |
| `js/diversity.js` | Greedy same-topic run limit |
| `js/explain.js` | Plain-English note per pin |
| `js/app.js` | State, event wiring, rendering |

## Run it

Open `index.html` in a browser. Some browsers block ES modules on `file://`
URLs; if the page is blank, serve the folder with any static server (for
example `python3 -m http.server`) and open `http://localhost:8000`. No build
step, no dependencies, no network requests.

## Design decisions and tradeoffs

- **Rules instead of a trained model.** Weighted rules are easy to read and
  explain. A real system would learn the weights (or a whole model) from
  engagement data, but the pipeline around the model is the same shape.
- **Dedupe by image id.** Real near-duplicate detection compares image
  content; here reposts share an `imageId`, which keeps the idea visible
  without image processing.
- **Greedy diversity.** It is simple and predictable, but it can push a strong
  pin quite far down when one topic dominates. A softer approach would subtract
  a penalty per repeat instead of using a hard limit.
- **Deterministic data.** Pin ages and save counts come from arithmetic on the
  pin number, so the page looks the same on every load.
- **Re-run everything on each change.** With ~80 pins this is instant and keeps
  the code free of caching logic.

## What I'd do next

- Add a "creator" diversity rule alongside topic.
- Let visitors save or hide a pin from the feed and watch it disappear.
- Log simulated clicks and show how click-through would shift the weights.
- Add small unit tests for each pipeline stage.

## Built with Claude Code

This project was built by Shams Sikder with Claude Code (AI-assisted). The code
is kept small, with one job per module, so each step can be read on its own.
