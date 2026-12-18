// Turns the numbers behind a pin into a short, plain-English note.

import { SIGNALS } from "./scoring.js";
import { topicLabel } from "./data.js";

export function explainPin(item, diversityOn, maxRun) {
  const notes = [];

  // Which signal added the most points?
  let best = null;
  for (const signal of SIGNALS) {
    if (!best || item.points[signal.id] > item.points[best.id]) best = signal;
  }
  if (item.score === 0) {
    notes.push("Scores 0 with the current weights, so it sits near the end.");
  } else {
    notes.push(`Biggest boost: ${best.label.toLowerCase()} (+${item.points[best.id].toFixed(1)}).`);
  }

  notes.push(item.sources.includes("board")
    ? "From a board you follow."
    : "Picked because you like " + topicLabel(item.pin.topic).toLowerCase() + ".");

  // How far did the diversity re-ranker move it?
  const moved = item.rankBefore - item.rankAfter;
  const topic = topicLabel(item.pin.topic).toLowerCase();
  if (diversityOn && moved < 0) {
    notes.push(`Moved down ${-moved} so no more than ${maxRun} ${topic} pins sit in a row.`);
  } else if (diversityOn && moved > 0) {
    notes.push(`Moved up ${moved} to break up a run of another topic.`);
  }
  return notes.join(" ");
}
