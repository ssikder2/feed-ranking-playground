// Wires the controls to the pipeline and draws the results.
// Every change re-runs the whole pipeline: candidates -> score -> diversify.

import { TOPICS, BOARDS, PINS, USERS, topicLabel, topicHue } from "./data.js";
import { buildCandidatePool } from "./candidates.js";
import { SIGNALS, DEFAULT_WEIGHTS, scoreCandidates } from "./scoring.js";
import { diversify, longestTopicRun } from "./diversity.js";
import { explainPin } from "./explain.js";

const FEED_SIZE = 24;
const SIGNAL_COLORS = {
  topicMatch: "#2f5d8a",
  recency: "#3c8d6e",
  popularity: "#c08a2b",
  followedCreator: "#8a4f9e",
};

const state = {
  user: USERS[0],
  interests: new Set(),
  followedBoards: new Set(),
  weights: { ...DEFAULT_WEIGHTS },
  diversityOn: true,
  maxRun: 2,
  view: "feed",
};

const $ = (id) => document.getElementById(id);

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
}

// ---------- pipeline ----------

function runPipeline() {
  // The "viewer" is the sample user plus whatever the visitor changed.
  const viewer = {
    ...state.user,
    interests: [...state.interests],
    followedBoards: [...state.followedBoards],
  };
  const { pool, stats } = buildCandidatePool(PINS, viewer);
  const ranked = scoreCandidates(pool, viewer, state.weights, BOARDS);
  const maxRun = state.diversityOn ? state.maxRun : Infinity;
  const final = diversify(ranked, maxRun);

  ranked.forEach((item, index) => { item.rankBefore = index + 1; });
  final.forEach((item, index) => { item.rankAfter = index + 1; });
  return { stats, ranked, final };
}

// ---------- controls ----------

function loadUser(user) {
  state.user = user;
  state.interests = new Set(user.interests);
  state.followedBoards = new Set(user.followedBoards);
  renderUserControls();
}

function checkbox(value, label, checked) {
  return `<label class="check"><input type="checkbox" value="${value}" ${checked ? "checked" : ""}> ${escapeHtml(label)}</label>`;
}

function renderUserControls() {
  const user = state.user;
  $("user-summary").textContent =
    `Saved ${user.savedPins.length} pins, hid ${user.hiddenPins.length}.`;

  $("interest-list").innerHTML = TOPICS
    .map((t) => checkbox(t.id, t.label, state.interests.has(t.id))).join("");

  const subTags = user.interests.filter((tag) => !TOPICS.some((t) => t.id === tag));
  $("extra-interests").textContent = "Also likes: " + subTags.join(", ");

  $("board-list").innerHTML = BOARDS
    .map((b) => checkbox(b.id, `${b.name} · ${b.creator}`, state.followedBoards.has(b.id))).join("");
}

function renderWeightSliders() {
  $("weight-list").innerHTML = SIGNALS.map((s) => `
    <label class="slider">
      <span><i class="swatch" style="background:${SIGNAL_COLORS[s.id]}"></i>${s.label}
        <output id="weight-${s.id}-value">${state.weights[s.id]}</output></span>
      <input type="range" min="0" max="10" step="1" data-signal="${s.id}" value="${state.weights[s.id]}">
      <small>${s.help}</small>
    </label>`).join("");
}

function setupControls() {
  $("user-select").innerHTML = USERS
    .map((u) => `<option value="${u.id}">${escapeHtml(u.name)}</option>`).join("");
  $("user-select").addEventListener("change", (e) => {
    loadUser(USERS.find((u) => u.id === e.target.value));
    render();
  });

  $("interest-list").addEventListener("change", (e) => {
    toggleInSet(state.interests, e.target.value, e.target.checked);
    render();
  });
  $("board-list").addEventListener("change", (e) => {
    toggleInSet(state.followedBoards, e.target.value, e.target.checked);
    render();
  });

  $("weight-list").addEventListener("input", (e) => {
    const signalId = e.target.dataset.signal;
    state.weights[signalId] = Number(e.target.value);
    $(`weight-${signalId}-value`).textContent = e.target.value;
    render();
  });
  $("reset-weights").addEventListener("click", () => {
    state.weights = { ...DEFAULT_WEIGHTS };
    renderWeightSliders();
    render();
  });

  $("diversity-toggle").addEventListener("change", (e) => {
    state.diversityOn = e.target.checked;
    $("max-run").disabled = !state.diversityOn;
    render();
  });
  $("max-run").addEventListener("input", (e) => {
    state.maxRun = Number(e.target.value);
    $("max-run-value").textContent = e.target.value;
    render();
  });

  for (const tab of document.querySelectorAll("[data-view]")) {
    tab.addEventListener("click", () => {
      state.view = tab.dataset.view;
      render();
    });
  }
}

function toggleInSet(set, value, shouldInclude) {
  if (shouldInclude) set.add(value);
  else set.delete(value);
}

// ---------- results ----------

function renderPipelineStats(stats, finalCount) {
  const steps = [
    [stats.generated, "candidates from boards + interests"],
    [-stats.removedAsSeen, "already saved or hidden"],
    [-stats.removedAsDuplicate, "near-duplicate images"],
    [Math.min(finalCount, FEED_SIZE), `shown (top ${FEED_SIZE})`],
  ];
  $("pipeline").innerHTML = steps.map(([count, label]) =>
    `<li><strong>${count < 0 ? "−" + -count : count}</strong> ${label}</li>`).join("");
}

function thumbnailStyle(pin) {
  const hue = topicHue(pin.topic);
  return `background: linear-gradient(135deg, hsl(${hue} 45% ${pin.lightness}%), hsl(${hue + 25} 50% ${pin.lightness - 14}%))`;
}

function scoreBar(item) {
  const totalWeight = SIGNALS.reduce((sum, s) => sum + state.weights[s.id], 0) || 1;
  const segments = SIGNALS.map((s) => {
    const width = (item.points[s.id] / totalWeight) * 100;
    return `<span style="width:${width}%;background:${SIGNAL_COLORS[s.id]}" title="${s.label}: ${item.points[s.id].toFixed(1)}"></span>`;
  }).join("");
  const breakdown = SIGNALS.map((s) => `${s.label} ${item.points[s.id].toFixed(1)}`).join(" · ");
  return `<div class="score-bar" aria-hidden="true">${segments}</div>
    <p class="breakdown">${breakdown}</p>`;
}

function movedBadge(item) {
  const moved = item.rankBefore - item.rankAfter;
  if (!state.diversityOn || moved === 0) return "";
  return moved > 0
    ? `<span class="badge up">↑${moved}</span>`
    : `<span class="badge down">↓${-moved}</span>`;
}

function renderFeed(final) {
  const top = final.slice(0, FEED_SIZE);
  if (top.length === 0) {
    $("feed").innerHTML = `<p class="empty">No candidates. Tick an interest or follow a board to fill the feed.</p>`;
    return;
  }
  $("feed").innerHTML = top.map((item) => `
    <article class="card">
      <div class="thumb" style="${thumbnailStyle(item.pin)}">
        <span class="rank">#${item.rankAfter}</span>${movedBadge(item)}
        <span class="thumb-tag">${escapeHtml(item.pin.tags[1])}</span>
      </div>
      <div class="card-body">
        <h3>${escapeHtml(item.pin.title)}</h3>
        <p class="meta">${topicLabel(item.pin.topic)} · ${escapeHtml(item.pin.creator)} ·
          ${item.pin.ageDays}d old · ${item.pin.saves} saves</p>
        <p class="score">Score <strong>${item.score.toFixed(1)}</strong></p>
        ${scoreBar(item)}
        <p class="note">${escapeHtml(explainPin(item, state.diversityOn, state.maxRun))}</p>
      </div>
    </article>`).join("");
}

function compareRow(item, rank) {
  const moved = item.rankBefore !== item.rankAfter;
  return `<li class="${moved && state.diversityOn ? "moved" : ""}">
    <span class="pos">${rank}</span>
    <i class="dot" style="background:hsl(${topicHue(item.pin.topic)} 50% 50%)"></i>
    <span class="title">${escapeHtml(item.pin.title)}</span>
    <span class="topic">${topicLabel(item.pin.topic)}</span>
    ${rank === item.rankAfter ? movedBadge(item) : ""}
  </li>`;
}

function renderCompare(ranked, final) {
  const before = ranked.slice(0, FEED_SIZE);
  const after = final.slice(0, FEED_SIZE);
  const movedCount = after.filter((item) => item.rankBefore !== item.rankAfter).length;
  $("compare").innerHTML = `
    <p class="compare-summary">
      Longest same-topic run: <strong>${longestTopicRun(before)}</strong> before,
      <strong>${longestTopicRun(after)}</strong> after.
      ${state.diversityOn ? `${movedCount} of the top ${after.length} pins changed position.`
        : "Diversity is off, so both lists match."}
    </p>
    <div class="compare-columns">
      <div><h3>Before: sorted by score</h3>
        <ol class="rank-list">${before.map((item) => compareRow(item, item.rankBefore)).join("")}</ol></div>
      <div><h3>After: diversity re-rank</h3>
        <ol class="rank-list">${after.map((item) => compareRow(item, item.rankAfter)).join("")}</ol></div>
    </div>`;
}

function renderLegend() {
  $("legend").innerHTML = SIGNALS.map((s) =>
    `<span><i class="swatch" style="background:${SIGNAL_COLORS[s.id]}"></i>${s.label}</span>`).join("");
}

function render() {
  const { stats, ranked, final } = runPipeline();
  renderPipelineStats(stats, final.length);

  const showFeed = state.view === "feed";
  $("feed").hidden = !showFeed;
  $("legend").hidden = !showFeed;
  $("compare").hidden = showFeed;
  for (const tab of document.querySelectorAll("[data-view]")) {
    tab.setAttribute("aria-selected", String(tab.dataset.view === state.view));
  }

  if (showFeed) renderFeed(final);
  else renderCompare(ranked, final);
}

// ---------- start ----------

setupControls();
renderWeightSliders();
renderLegend();
loadUser(USERS[0]);
render();
