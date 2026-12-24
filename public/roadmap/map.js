// The roadmap's map: draws the lines and shows the stop you pick. Without it, the page is a plain list.
{
  const $ = (id) => document.getElementById(id);
  const map = $("map"), lines = $("lines"), side = $("stop"), sheet = $("sheet"), stops = [...map.querySelectorAll(".st")];
  const wide = matchMedia("(min-width: 981px)"), phone = matchMedia("(max-width: 620px)");
  let chosen = stops[0];
  document.documentElement.classList.add("has-map");
  side.hidden = false;

  const make = (tag, text, cls = "") => { const e = document.createElement(tag); e.textContent = text; e.className = cls; return e; };
  function fill(box, close) {
    const state = chosen.querySelector("small").textContent, title = make("h2", chosen.querySelector("b").textContent);
    title.tabIndex = -1;
    box.replaceChildren(...(close ? [close] : []), title, make("div", state[0].toUpperCase() + state.slice(1), `state ${chosen.classList.contains("is-done") ? "is-done" : ""}`), ...[...chosen.querySelector(".st__more").children].map((e) => e.cloneNode(true)));
    return title;
  }
  function pick(stop, open) {
    chosen = stop;
    for (const s of stops) s.querySelector("button").toggleAttribute("aria-current", s === stop);
    fill(side);
    if (!open || wide.matches) return;
    const close = make("button", "Close", "stop__close");
    close.type = "button";
    close.addEventListener("click", () => sheet.close());
    const title = fill(sheet, close);
    sheet.showModal();
    title.focus();
  }
  function draw() {
    const from = map.getBoundingClientRect();
    const at = (s) => { const r = s.querySelector(".st__dot").getBoundingClientRect(); return [r.left + r.width / 2 - from.left, r.top + r.height / 2 - from.top]; };
    const parts = [], line = (d, on, later) => { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); for (const [k, v] of Object.entries({ d, fill: "none", stroke: on ? "#2f7d4f" : "#363940", "stroke-width": 4, "stroke-linecap": "round", ...(later ? { "stroke-dasharray": "2 10" } : {}) })) p.setAttribute(k, v); parts.push(p); };
    const is = (s, x) => s.classList.contains(`is-${x}`), ship = stops.find((s) => is(s, "ship"));
    if (phone.matches) for (let i = 1; i < stops.length; i += 1) line(`M${at(stops[i - 1])} L${at(stops[i])}`, is(stops[i], "done"), is(stops[i], "later"));
    else for (const lane of ["c1", "c2", "c3", "c4"]) {
      const row = (s) => Number(/\br(\d)/.exec(s.className)[1]);
      const own = stops.filter((s) => s.classList.contains(lane)).sort((a, b) => row(a) - row(b)), before = own.filter((s) => !is(s, "later")), after = own.find((s) => is(s, "later"));
      before.slice(1).forEach((s, i) => line(`M${at(before[i])} L${at(s)}`, is(s, "done") && is(before[i], "done")));
      const bend = (a, b) => { const y = (a[1] + b[1]) / 2; return `M${a} C${a[0]} ${y} ${b[0]} ${y} ${b}`; };
      // Straight down the lane as far as it goes, then over to the release.
      const [x, y] = at(before.at(-1)), [, sy] = at(ship), turn = Math.max(y, sy - 105);
      const mid = (turn + sy) / 2;
      line(`M${x} ${y} L${x} ${turn} C${x} ${mid} ${at(ship)[0]} ${mid} ${at(ship)}`);
      if (after) line(bend(at(ship), at(after)), false, true);
    }
    lines.replaceChildren(...parts);
  }
  for (const s of stops) s.querySelector("button").addEventListener("click", () => pick(s, true));
  sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); });
  wide.addEventListener("change", () => { if (wide.matches && sheet.open) sheet.close(); });
  new ResizeObserver(draw).observe(map);
  document.fonts?.ready.then(draw);
  pick(chosen, false);
}
