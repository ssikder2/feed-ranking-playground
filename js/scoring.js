// Stage 2 of the pipeline: give every candidate a score and sort.
// Each signal is a number from 0 to 1. The score is a weighted sum:
//   score = sum of (weight x signal)

export const SIGNALS = [
  { id: "topicMatch", label: "Topic match", help: "Share of the pin's tags you're interested in" },
  { id: "recency", label: "Recency", help: "Newer pins score higher; 60+ days old scores 0" },
  { id: "popularity", label: "Save count", help: "Saves compared with the most-saved candidate" },
  { id: "followedCreator", label: "Followed creator", help: "1 if you follow one of the creator's boards" },
];

export const DEFAULT_WEIGHTS = {
  topicMatch: 5,
  recency: 3,
  popularity: 2,
  followedCreator: 4,
};

const MAX_AGE_DAYS = 60;

// Work out the four 0-to-1 signals for one pin.
function computeSignals(pin, context) {
  const matchingTags = pin.tags.filter((tag) => context.interests.has(tag)).length;
  return {
    topicMatch: matchingTags / pin.tags.length,
    recency: Math.max(0, 1 - pin.ageDays / MAX_AGE_DAYS),
    popularity: context.maxSaves > 0 ? pin.saves / context.maxSaves : 0,
    followedCreator: context.followedCreators.has(pin.creator) ? 1 : 0,
  };
}

// Score every candidate and return a new list, best first.
// Each item keeps its signals and per-signal points so the UI can explain it.
export function scoreCandidates(candidates, user, weights, boards) {
  const followedCreators = new Set(
    boards.filter((b) => user.followedBoards.includes(b.id)).map((b) => b.creator)
  );
  const context = {
    interests: new Set(user.interests),
    followedCreators,
    maxSaves: Math.max(0, ...candidates.map((c) => c.pin.saves)),
  };

  const scored = candidates.map((candidate) => {
    const signals = computeSignals(candidate.pin, context);
    const points = {};
    let score = 0;
    for (const signal of SIGNALS) {
      points[signal.id] = weights[signal.id] * signals[signal.id];
      score += points[signal.id];
    }
    return { ...candidate, signals, points, score };
  });

  // Highest score first; ties go to the newer pin so the order is stable.
  scored.sort((a, b) => b.score - a.score || a.pin.ageDays - b.pin.ageDays);
  return scored;
}
