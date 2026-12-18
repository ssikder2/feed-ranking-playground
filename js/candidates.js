// Stage 1 of the pipeline: decide WHICH pins are even considered.
// generate -> drop already seen -> drop near-duplicates

// Pull pins from two sources: boards the user follows, and topics they like.
export function generateCandidates(pins, user) {
  const followed = new Set(user.followedBoards);
  const interests = new Set(user.interests);
  const candidates = [];

  for (const pin of pins) {
    const sources = [];
    if (followed.has(pin.boardId)) sources.push("board");
    if (interests.has(pin.topic)) sources.push("interest");
    if (sources.length > 0) candidates.push({ pin, sources });
  }
  return candidates;
}

// Drop pins the user already saved or hid. We compare by image, not by pin id,
// so a repost of something they saved is dropped too.
export function removeSeenPins(candidates, allPins, user) {
  const seenImages = new Set();
  for (const pinId of [...user.savedPins, ...user.hiddenPins]) {
    const pin = allPins.find((p) => p.id === pinId);
    if (pin) seenImages.add(pin.imageId);
  }
  return candidates.filter((c) => !seenImages.has(c.pin.imageId));
}

// Pins that share an image are near-duplicates. Keep the copy with the most saves.
export function removeNearDuplicates(candidates) {
  const bestByImage = new Map();
  for (const candidate of candidates) {
    const current = bestByImage.get(candidate.pin.imageId);
    if (!current || candidate.pin.saves > current.pin.saves) {
      bestByImage.set(candidate.pin.imageId, candidate);
    }
  }
  const kept = new Set(bestByImage.values());
  return candidates.filter((c) => kept.has(c));
}

// Run all three steps and report how many pins survived each one.
export function buildCandidatePool(allPins, user) {
  const generated = generateCandidates(allPins, user);
  const unseen = removeSeenPins(generated, allPins, user);
  const pool = removeNearDuplicates(unseen);

  const stats = {
    generated: generated.length,
    removedAsSeen: generated.length - unseen.length,
    removedAsDuplicate: unseen.length - pool.length,
    pool: pool.length,
  };
  return { pool, stats };
}
