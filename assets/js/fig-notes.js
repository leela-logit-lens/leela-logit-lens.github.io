/* Notes drawn over three paper figures, as on the poster and the talk slides: the forgotten puzzles in Finding 1, and in
   Finding 3 the late layers' turn to safe play and the solve-rate gain from steering. Each figure's notes are drawn in once
   it scrolls into view (at once with reduced motion).
   Coordinates are pixels of the figure's PNG; the dark render has the same geometry, and a phone version cut onto a wider
   canvas (make_phone_figures.py) gives the offset of the figure in it. */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const delay = (e, t) => (e.style.setProperty("--t", `${t}s`), e);

  // text in the notes' hand (italic, red, with a halo in the page colour)
  function text(g, x, y, s, t, o = {}) {
    const e = el("text", { x, y, class: "fn-text fn-fade", "text-anchor": o.anchor || "start", "font-size": o.size || 58 }, g);
    e.textContent = s;
    return delay(e, t);
  }
  // a pen stroke along path d, drawn from its start; its open arrowhead (at the end, pointing along (ax, ay)) follows
  function arrow(g, d, end, dir, t, o = {}) {
    const [ex, ey] = end, l = Math.hypot(dir[0], dir[1]), ax = dir[0] / l, ay = dir[1] / l, hl = o.head || 26, an = 0.5;
    const wing = (s) => [ex - hl * (ax * Math.cos(s * an) - ay * Math.sin(s * an)), ey - hl * (ay * Math.cos(s * an) + ax * Math.sin(s * an))];
    const [w1, w2] = [wing(1), wing(-1)];
    const head = `M${w1[0]},${w1[1]} L${ex},${ey} L${w2[0]},${w2[1]}`;
    const dur = o.dur || 0.6;
    [["fn-halo", d], ["fn-line", d]].forEach(([c, p]) => {
      const e = delay(el("path", { d: p, class: `${c} fn-draw`, pathLength: 1 }, g), t);
      e.style.setProperty("--d", `${dur}s`);
    });
    [["fn-halo", head], ["fn-line", head]].forEach(([c, p]) => delay(el("path", { d: p, class: `${c} fn-fade fn-quick` }, g), t + dur - 0.1));
  }
  // a quadratic curve from a to b, bent sideways by bend (a share of its length; positive: to the left of a -> b)
  function curve(a, b, bend) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / len, ny = -(b[0] - a[0]) / len;
    const q = [(a[0] + b[0]) / 2 + nx * bend * len, (a[1] + b[1]) / 2 + ny * bend * len];
    return { d: `M${a[0]},${a[1]} Q${q[0]},${q[1]} ${b[0]},${b[1]}`, end: b, dir: [b[0] - q[0], b[1] - q[1]] };
  }
  const draw = (g, c, t, o) => arrow(g, c.d, c.end, c.dir, t, o);

  // Axes, from the tick marks of each PNG
  const solveY = (p) => 846.5 - p * 7.25; // Puzzle solve rates: 0% at y 846.5, 100% at 121.5; Final at x 1355
  const steerX = (k) => 249 + (k * 914) / 15; // Steering effects: read-out k (0 input, 15 final)
  const steerY = (p) => 791.5 - (p - 88) * 105; // 88% at y 791.5, 94% at 161.5

  const FIGS = {
    // Finding 1: the hatched gap and its size at the final layer (solved by some layer 93.05%, by the output 88.56%)
    forgotten: {
      w: 1437, h: 1087,
      draw(g) {
        // large (the figure is shown small): one line in the free corner under the curves, running over the plot's right
        // edge, with an arrow up into the hatching where it is widest
        text(g, 1460, 702, "Forgotten puzzles", 0, { anchor: "end", size: 80 });
        draw(g, curve([1000, 634], [1050, 520], 0.22), 0.2, { head: 30 });
        // the gap at the output, and its size beside the plot (the CSS leaves room for it on narrow screens)
        const x = 1368, y0 = solveY(93.05), y1 = solveY(88.56), b = `M${x - 18},${y0} H${x} V${y1} H${x - 18}`;
        delay(el("path", { d: b, class: "fn-halo fn-draw", pathLength: 1 }, g), 0.75);
        delay(el("path", { d: b, class: "fn-line fn-draw fn-thin", pathLength: 1 }, g), 0.75);
        text(g, x + 20, (y0 + y1) / 2 + 33, "4.5%", 1.05, { size: 96 });
      },
    },
    // Finding 3, left: late layers give up aggression (opponent king vulnerability, own threats) for safety (fewer threats
    // from the opponent), as on slide 14
    preferences: {
      w: 1300, h: 1076, dur: 1.75, // until its last arrowhead is drawn
      draw(g) {
        // each arrow runs along its lines, a little off them, as on the poster
        text(g, 1150, 140, "Less aggression", 0, { anchor: "end", size: 62 });
        draw(g, curve([1062, 196], [1194, 266], 0.1), 0.2);
        text(g, 1046, 540, "More safety", 0.8, { anchor: "end", size: 62 });
        draw(g, curve([1058, 510], [1148, 392], -0.04), 1.0);
      },
    },
    // Finding 3, right: the best single setting (threats (opp.) after layer 13, held out) against the unsteered model,
    // as on slide 15: 88.6% -> 92.4%, +3.8 points (the difference of the two values shown; unrounded 3.865)
    steering: {
      w: 1245, h: 1076, phone: { x: -55, w: 1300 },
      after: "preferences", // side by side on wide screens: the left plot's notes first, then these
      draw(g) {
        const x = steerX(14), y0 = steerY(88.56), y1 = steerY(92.425), r = 17;
        text(g, 1150, 792, "88.6%", 0, { anchor: "middle" });
        // the arrow rises from a short bar on the unsteered model's line (a ⊥, as on the poster)
        const bar = `M${x - 24},${y0} H${x + 24}`;
        delay(el("path", { d: bar, class: "fn-halo fn-fade" }, g), 0.15);
        delay(el("path", { d: bar, class: "fn-line fn-fade" }, g), 0.15);
        arrow(g, `M${x},${y0} V${y1 + r + 6}`, [x, y1 + r + 6], [0, -1], 0.25, { dur: 1.1 });
        delay(el("circle", { cx: x, cy: y1, r, class: "fn-halo fn-pop" }, g), 1.3);
        delay(el("circle", { cx: x, cy: y1, r, class: "fn-line fn-pop" }, g), 1.3);
        text(g, 1150, y1 - 34, "92.4%", 1.4, { anchor: "middle" });
        text(g, 1040, 648, "+3.8 points", 1.6, { anchor: "end" });
      },
    },
  };

  const started = {}; // when each figure's notes began to draw (ms), for figures whose notes wait for another's
  const shows = {};
  document.querySelectorAll("img[data-notes]").forEach((img) => {
    const spec = FIGS[img.dataset.notes];
    const host = img.closest(".figure");
    if (!spec || !host) return;
    host.classList.add("has-notes");
    const svg = el("svg", { class: "fn", "aria-hidden": "true" }, host);
    spec.draw(el("g", {}, svg));
    const place = () => {
      const phone = spec.phone && /_phone/.test(img.currentSrc || "");
      const vb = phone ? [spec.phone.x, 0, spec.phone.w, spec.h] : [0, 0, spec.w, spec.h];
      svg.setAttribute("viewBox", vb.join(" "));
      const a = img.getBoundingClientRect(), b = host.getBoundingClientRect();
      Object.assign(svg.style, { left: `${a.left - b.left}px`, top: `${a.top - b.top}px`, width: `${a.width}px`, height: `${a.height}px` });
    };
    // the figure's other images (a legend, the plot beside it) can move this one when they load or the layout changes
    place();
    host.querySelectorAll("img").forEach((i) => i.addEventListener("load", place));
    if ("ResizeObserver" in window) { const ro = new ResizeObserver(place); ro.observe(img); ro.observe(host); }
    addEventListener("resize", place);
    const key = img.dataset.notes;
    const show = () => {
      if (started[key]) return;
      const prev = spec.after && FIGS[spec.after];
      if (prev && shows[spec.after]) {
        shows[spec.after](); // the one before (in view at the same time on wide screens) starts first
        const wait = started[spec.after] + prev.dur * 1000 - performance.now();
        if (wait > 0) { started[key] = -1; return setTimeout(() => { started[key] = performance.now(); svg.classList.add("is-on"); }, wait); }
      }
      started[key] = performance.now();
      svg.classList.add("is-on");
    };
    shows[key] = show;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      svg.classList.add("is-instant");
      show();
      return;
    }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); setTimeout(show, 250); }
    }, { threshold: 0.6 });
    io.observe(img);
  });
})();
