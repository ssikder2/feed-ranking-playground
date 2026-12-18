// Stage 3 of the pipeline: re-rank so one topic can't take over the feed.
//
// Greedy rule: walk down the scored list. At each slot, take the highest-scored
// pin that would NOT make more than `maxRun` pins of the same topic in a row.
// If every remaining pin would break the rule (only one topic left), take the
// best one anyway rather than leave the feed short.

function wouldBreakRun(feedSoFar, topic, maxRun) {
  if (feedSoFar.length < maxRun) return false;
  const lastFew = feedSoFar.slice(feedSoFar.length - maxRun);
  return lastFew.every((item) => item.pin.topic === topic);
}

export function diversify(rankedItems, maxRun) {
  const remaining = rankedItems.slice();
  const result = [];

  while (remaining.length > 0) {
    let pickIndex = remaining.findIndex(
      (item) => !wouldBreakRun(result, item.pin.topic, maxRun)
    );
    if (pickIndex === -1) pickIndex = 0;
    result.push(remaining[pickIndex]);
    remaining.splice(pickIndex, 1);
  }
  return result;
}

// Length of the longest stretch of same-topic pins in a list.
export function longestTopicRun(items) {
  let longest = 0;
  let current = 0;
  items.forEach((item, index) => {
    const sameAsPrevious = index > 0 && items[index - 1].pin.topic === item.pin.topic;
    current = sameAsPrevious ? current + 1 : 1;
    longest = Math.max(longest, current);
  });
  return longest;
}
