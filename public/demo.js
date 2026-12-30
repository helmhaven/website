// The parts of the page that can be pressed. Everything here is made-up data:
// nothing is sent anywhere and nothing is remembered.
const $ = (id) => document.getElementById(id);

/** Makes an element. Text goes in as text, never as HTML. */
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === "class") node.className = value;
    else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value);
  }
  node.append(...children.filter((child) => child != null));
  return node;
}

function svg(paths, box = "0 0 24 24") {
  const make = (name) => document.createElementNS("http://www.w3.org/2000/svg", name);
  const node = make("svg");
  node.setAttribute("viewBox", box);
  node.setAttribute("aria-hidden", "true");
  const path = make("path");
  path.setAttribute("d", paths);
  node.append(path);
  return node;
}

/** One pressed button in a group. */
function choose(group, pick) {
  const buttons = [...$(group).querySelectorAll("button")];
  buttons.forEach((button, index) => button.addEventListener("click", () => {
    buttons.forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
    pick(index);
  }));
}

const row = (name, sub, word, tone) => el("div", { class: "row" },
  el("div", {}, el("strong", {}, name), el("small", {}, sub)), el("b", { class: tone }, word));

// ---- The phone ----
const UPDATES = {
  "media-server": {
    sub: "Package updates", what: "14 packages",
    changes: [["openssl", "3.0.15 to 3.0.17"], ["curl", "7.88.1-10 to 7.88.1-12"], ["12 more", "Small updates"], ["Restart", "May be needed"], ["Snapshot", "Taken first"]],
    steps: [["Taking a snapshot", "Snapshot taken"], ["Installing the update", "Update installed"], ["Checking it", "Running and healthy"]],
    end: ["Patched", "media-server is up to date"], row: ["Patched", "New version confirmed", "good"]
  },
  subtitles: {
    sub: "App on media-server", what: "1 app",
    changes: [["subtitles", "1.5.2 to 1.5.3"], ["Its settings", "Kept"], ["Snapshot", "Taken first"]],
    steps: [["Taking a snapshot", "Snapshot taken"], ["Installing the update", "Update installed"], ["Checking it", "The app didn't start", true], ["Putting it back", "Back to how it was"]],
    end: ["Rolled back", "The update failed, so it was undone"], row: ["Rolled back", "Back to how it was", "warn"]
  }
};
const done = new Set();
const page = document.querySelector(".phone__page");
let timer = 0;

function hint() {
  const left = Object.keys(UPDATES).filter((name) => !done.has(name));
  $("hint").textContent = left.length === 0 ? "That's the whole idea."
    : done.has("media-server") ? "Now try subtitles. That one goes wrong." : "Try it. Press Preview.";
  $("fix-title").textContent = left.length ? "Fix now" : "Nothing left to press";
  $("fix-title").className = left.length ? "bad" : "";
  $("fix-sub").textContent = left.length ? "Used by attackers. Quick ones first" : "One patched, one safely undone";
  $("over").hidden = done.size === 0;
}

function drawRow(name) {
  const line = document.querySelector(`[data-row="${name}"]`);
  const update = UPDATES[name];
  const [word, sub, tone] = update.row;
  line.querySelector("small").textContent = done.has(name) ? sub : update.sub;
  line.lastElementChild.replaceWith(done.has(name) ? el("b", { class: tone }, word)
    : el("button", { type: "button", class: "go", "aria-label": `Preview the update for ${name}`, onclick: () => open(name) }, "Preview"));
}

function sheet(title, sub, ...rest) {
  const heading = el("h3", { id: "sheet-title", tabindex: "-1" }, title);
  $("sheet").replaceChildren(heading, el("small", {}, sub), ...rest.filter(Boolean));
  return heading;
}

function open(name) {
  const update = UPDATES[name];
  page.inert = true;
  const heading = sheet(`Patch ${name}?`, update.what,
    el("ul", {}, ...update.changes.map(([what, how]) => el("li", {}, what, el("span", {}, how)))),
    el("div", { class: "pair" },
      el("button", { type: "button", onclick: () => close(name) }, "Close"),
      el("button", { type: "button", class: "yes", onclick: () => run(name, 0) }, "Patch now")));
  $("shade").hidden = false;
  $("sheet").hidden = false;
  heading.focus({ preventScroll: true });
}

function close(name) {
  $("sheet").hidden = true;
  $("shade").hidden = true;
  page.inert = false;
  (document.querySelector(`[data-row="${name}"] button`) || document.querySelector("#fix button") || $("over")).focus({ preventScroll: true });
}

const MARK = { ok: "M5 13l4 4L19 7", bad: "M6 6l12 12M18 6L6 18", now: "M12 3a9 9 0 1 1-9 9", wait: "M12 12h.01" };

function run(name, step) {
  const update = UPDATES[name];
  const ended = step === update.steps.length;
  // The step that puts things back is only there once something went wrong.
  const shown = update.steps.filter((_, index) => index < 3 || step >= 3);
  const steps = el("ul", { class: "steps", "aria-live": "polite" }, ...shown.map(([doing, did, failed], index) => {
    const state = index < step ? (failed ? "bad" : "ok") : index === step ? "now" : "wait";
    return el("li", { class: state }, svg(MARK[state]), index < step ? did : doing);
  }));
  const heading = sheet(ended ? update.end[0] : `Patching ${name}`, ended ? update.end[1] : "This takes a few minutes in real life", steps,
    ended ? el("div", { class: "pair" }, el("button", { type: "button", class: "yes", onclick: () => close(name) }, "Done")) : null);
  heading.focus({ preventScroll: true });
  if (ended) {
    done.add(name);
    drawRow(name);
    hint();
  } else {
    timer = setTimeout(() => run(name, step + 1), 1200);
  }
}

for (const button of document.querySelectorAll("[data-row] button")) {
  button.addEventListener("click", () => open(button.closest("[data-row]").dataset.row));
}
$("sheet").addEventListener("keydown", (event) => {
  if (event.key === "Escape") [...$("sheet").querySelectorAll("button")].find((button) => /^(Close|Done)$/u.test(button.textContent))?.click();
});
$("over").addEventListener("click", () => {
  clearTimeout(timer);
  done.clear();
  Object.keys(UPDATES).forEach(drawRow);
  hint();
  document.querySelector("#fix button").focus({ preventScroll: true });
});
hint();

// ---- A hundred flaws ----
const ATTACKED = [7, 23, 41, 58, 76, 90];
const REACHABLE = [23, 76];
const dots = Array.from({ length: 100 }, () => el("i"));
$("dots").append(...dots);
choose("stages", (stage) => {
  const hot = stage === 1 ? ATTACKED : REACHABLE;
  dots.forEach((dot, index) => { dot.className = stage === 0 ? "" : hot.includes(index) ? "hot" : "off"; });
  $("stage-say").textContent = ["100 known flaws. Where would you start?", "6 are being used by attackers right now.", "2 of those are on a machine the internet can reach. Start there."][stage];
});

// ---- It works, it breaks ----
const START = [["9:41", "Snapshot taken", "The whole machine, just before"], ["9:42", "Update installed", "14 packages"]];
const ENDS = [
  [["9:43", "Checked", "New versions running, nothing stopped"], ["9:43", "Patched", "You get a message that it's done", "good"]],
  [["9:43", "A check failed", "One service didn't come back", "bad"], ["9:45", "Rolled back", "The machine is as it was, and you get a message", "warn"]]
];
choose("outcomes", (index) => $("story").replaceChildren(...[...START, ...ENDS[index]].map(([time, head, sub, tone]) =>
  el("li", {}, el("time", {}, time), el("div", {}, el("strong", { class: tone || "" }, head), el("small", {}, sub))))));

// ---- The app ----
const AREAS = [
  { name: "Overview", state: ["Everything is healthy", "good"], list: "Media", rows: [["Jellyfin", "7 of 7 checks", "Healthy", "good"], ["Sonarr", "5 of 5 checks", "Healthy", "good"], ["Radarr", "5 of 5 checks", "Healthy", "good"], ["Prowlarr", "3 of 3 checks", "Healthy", "good"], ["qBittorrent", "3 of 3 checks", "Healthy", "good"]] },
  { name: "Media", state: ["2 new requests", "warn"], list: "Downloading", rows: [["The Glass Orchard", "Movie, through Radarr", "63%", ""], ["Static Bloom", "Series, through Sonarr", "28%", ""], ["Night Shift at Orbit Station", "Movie, finished an hour ago", "Ready", "good"]] },
  { name: "Servers", state: ["1 machine is stopped", "warn"], bars: [["Processor", 16], ["Memory", 32], ["Storage", 31]], list: "VMs and containers", rows: [["media-server", "VM 100", "Running", "good"], ["home-hub", "VM 200", "Running", "good"], ["sandbox", "VM 202", "Stopped", "warn"]] }
];

/** Fifty small lines, the first ones lit. */
function meter(percent) {
  const lines = (from, to) => Array.from({ length: to - from }, (_, index) => `M${(from + index) * 4 + 1} 0V10`).join("");
  const lit = Math.round(percent / 2);
  const node = svg(lines(lit, 50), "0 0 200 10");
  node.setAttribute("preserveAspectRatio", "none");
  node.firstChild.setAttribute("stroke", "#363940");
  const on = node.firstChild.cloneNode();
  on.setAttribute("d", lines(0, lit));
  on.setAttribute("stroke", "#4ade80");
  node.append(on);
  for (const path of node.children) path.setAttribute("stroke-width", "2");
  return node;
}

choose("areas", (index) => {
  const area = AREAS[index];
  $("area").replaceChildren(
    el("strong", { class: "app__title" }, area.name), el("span", { class: area.state[1] }, area.state[0]),
    ...(area.bars ? [el("div", { class: "bars" }, ...area.bars.map(([name, percent]) =>
      el("div", { class: "card" }, el("div", {}, name, el("b", {}, `${percent}%`)), meter(percent))))] : []),
    el("div", { class: "card list" }, el("strong", {}, area.list), ...area.rows.map((line) => row(...line))));
});

// ---- Helmy ----
const ANSWERS = [
  "Sonarr was down from 2:10 to 2:14 AM. I restarted it, because your rule allows that. It has been healthy since.",
  "Every machine has a backup from the last day, except sandbox. It has no backup recorded.",
  "Two things are under Fix now. Open Security to see them and start the updates."
];
choose("asks", (index) => { $("answer").textContent = ANSWERS[index]; });

// ---- One icon for both apps ----
choose("places", (index) => {
  const away = index === 1;
  $("both").classList.toggle("is-away", away);
  $("both-state").textContent = away ? "Can't Be Reached" : "2 Need You";
  $("both-why").textContent = away ? "Join your home Wi-Fi or turn on your VPN" : "";
  $("both-say").textContent = away ? "Security isn't on the internet, so it says how to get there." : "Both apps answer.";
});
