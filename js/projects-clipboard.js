// ===== THE PROJECTS CLIPBOARD =====
// Opens after the spiral when the mechanic with the clipboard (garage) shows you the update on the cars.
// Edit the projects here: one sheet per entry, in this order. An entry with `empty: true` is a blank "coming soon" sheet.
// Adding a project = adding an entry; the arrows follow on their own.
var PROJECTS = [
  {
    job: "01",
    title: "SWIGGY DECIDE",
    tagline: "Independent product concept study",
    // THE PROBLEM and THE FIX: numbers (38%, 10 to 20) come out in red, words in CAPITALS (ORDER IT) in bold.
    problem: "38% of Swiggy and Zomato users feel overwhelmed by choice. Half spend 10 to 20 minutes just picking. The result: they reorder the usual, or close the app without ordering.",
    fix: "A chat inside Swiggy that helps you decide the way a friend would: it talks it through with you, gets what you're in the mood for, then lets you ORDER IT or COOK IT.",
    hook: "Why nobody's built it yet, and why it works →",   // the button at the bottom
    link: "[FULL STUDY URL]"          // until this is a real https:// link the button reads "Click here to read" and does nothing
  },
  { job: "02", empty: true }
];

// The art: the bare clipboard (board + clip, background cut out) and the clip cut from it on its own, so it can sit on top
// of the sheets. Every number below is in the art's own pixels ("units"); the clipboard is then scaled to the window with
// nearest-neighbour sampling so it stays crisp.
var PC = {
  board: "./assets/projects-clipboard.png",
  clip: "./assets/projects-clip.png",
  flipped: "./assets/projects-clipboard-flipped.png", // page 2 on: the clipboard with the sheets flipped over the top, covering the clip
  fold: "./assets/projects-fold.png",              // the same fold on its own, to sit over the sheet (its shadow see-through)
  foldMs: 100,                                     // the crossfade between the bare clip and the fold
  w: 1008, h: 816,
  clipAt: { x: 298, y: 0, w: 414, h: 193 },     // where the clip sits on the board
  boardTop: 123,                                // the board's top edge (the clip sticks out above it)
  paper: { x: 43, y: 160, w: 920, h: 610 },     // the sheets: an even strip of board left, right and below; the top tucked under the clip
  hinge: 192,                                   // the clip's bottom edge: the sheets flip over here
  line: 5,                                      // the sheets' dark outline
  body: 34, bodyMin: 24,                        // THE PROBLEM / THE FIX text size, and how far auto-fit may shrink it
  tagline: 30, taglineMin: 24,                  // the same for the tagline
  title: 56, titleMin: 44,                      // and the title
  dropMs: 520, flipMs: 450
};

// Builds the clipboard on top of the page, centred over the garage scene (on black, once the spiral has closed).
// opts: { mobile: true for touch devices, onClose: called once it should go away }
// Returns { key(e), destroy() }.
function createProjectsClipboard(opts) {
  opts = opts || {};
  var doc = document, win = window;
  var N = PROJECTS.length;
  var idx = 0;                       // the sheet on top; sheets before it are flipped over the clip
  var busy = false, closing = false, dead = false;
  var timers = [], L = null, cur = null, writer = null;
  var touch = !!(win.DEVICE && win.DEVICE.touch);
  var P = PC.paper;

  function el(tag, cls, parent, text) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function later(fn, ms) { var t = setTimeout(function () { if (!dead) fn(); }, ms); timers.push(t); return t; }
  function box(e, x, y, w, h) { e.style.left = x + "px"; e.style.top = y + "px"; e.style.width = w + "px"; e.style.height = h + "px"; }

  var root = el("div", "pc-root", doc.body);
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "Projects clipboard");
  var holder = el("div", "pc-box", root);              // the clipboard (css px)
  var art = el("div", "pc-art", holder);               // the same, in art units, scaled
  var flippedImg = el("img", "pc-board pc-flipped", art);   // page 2 on: under the bare clipboard, which fades off it
  flippedImg.src = PC.flipped; flippedImg.alt = ""; flippedImg.draggable = false;
  var boardImg = el("img", "pc-board", art);
  boardImg.src = PC.board; boardImg.alt = ""; boardImg.draggable = false;
  var slivers = el("div", "pc-slivers", art);          // flipped sheets: their edges peek out above the clip
  var peek = el("div", "pc-peek", art);                // the next sheet's edge, under the top one
  var stack = el("div", "pc-stack", art);              // the top sheet (and the one being revealed under it)
  var shadow = el("div", "pc-clip-shadow", art);       // the clip's shadow on the top sheet
  var clipImg = el("img", "pc-clip", art);
  clipImg.src = PC.clip; clipImg.alt = ""; clipImg.draggable = false;
  var foldImg = el("img", "pc-fold", art);              // page 2 on: the flipped sheets folded over the clip
  foldImg.src = PC.fold; foldImg.alt = ""; foldImg.draggable = false;
  var fly = el("div", "pc-fly", art);                  // a sheet flipping over the clip (above it)
  var nav = el("div", "pc-nav", art);
  var prev = el("button", "xm-arrow pc-arrow", nav, "◀");
  prev.type = "button"; prev.setAttribute("aria-label", "Previous sheet");
  var next = el("button", "xm-arrow pc-arrow", nav, "▶");
  next.type = "button"; next.setAttribute("aria-label", "Next sheet");
  var closeBtn = el("button", "xm-close", root, "X");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", "Close the clipboard");

  box(art, 0, 0, PC.w, PC.h);
  box(boardImg, 0, 0, PC.w, PC.h);
  box(flippedImg, 0, 0, PC.w, PC.h);
  box(clipImg, PC.clipAt.x, PC.clipAt.y, PC.clipAt.w, PC.clipAt.h);
  box(foldImg, 0, 0, PC.w, PC.h);
  box(shadow, PC.clipAt.x + 8, PC.hinge, PC.clipAt.w - 16, 12);
  box(peek, P.x + 10, P.y + P.h - 20, P.w - 20, 28);
  box(stack, 0, 0, PC.w, PC.h);
  box(fly, 0, 0, PC.w, PC.h);
  fly.style.perspectiveOrigin = "50% " + PC.hinge + "px";
  box(nav, P.x + 34, P.y + P.h - 86, P.w - 68, 64);

  // ---------- layout ----------
  function place() {
    // it fits inside the game's scene (the garage), never past it into the black bars around it
    var vw = win.innerWidth, vh = win.innerHeight, sc = doc.querySelector(".game-root");
    var R = sc ? sc.getBoundingClientRect() : null;
    if (!R || R.width < 50 || R.height < 50) R = { left: 0, top: 0, width: vw, height: vh };
    var m = Math.max(6, Math.round(Math.min(R.width, R.height) * 0.03));
    var S = Math.min((R.width - 2 * m) / PC.w, (R.height - 2 * m) / PC.h);
    var bw = PC.w * S, bh = PC.h * S, bx = Math.round(R.left + (R.width - bw) / 2), by = Math.round(R.top + (R.height - bh) / 2);
    L = { S: S, bx: bx, by: by, vw: vw };
    box(holder, bx, by, bw, bh);
    art.style.transform = "scale(" + S + ")";
    root.style.setProperty("--u", (1 / S).toFixed(4));      // touch CSS: art units per screen px, so text stays readable
    var size = touch ? Math.max(14, Math.round(44 * S)) : Math.round(Math.max(32, Math.min(44, 44 * S)));
    var x = bx + (PC.w - 22) * S - size / 2, y = by + (PC.boardTop + 22) * S - size / 2;
    closeBtn.style.width = closeBtn.style.height = size + "px";
    closeBtn.style.fontSize = Math.round(size * 0.34) + "px";
    closeBtn.style.left = Math.round(Math.max(R.left + 4, Math.min(R.left + R.width - size - 4, x))) + "px";
    closeBtn.style.top = Math.round(Math.max(R.top + 4, y)) + "px";
  }

  // ---------- a sheet ----------
  var paperTex = (function () {          // a very faint, blocky paper grain (3-unit specks, on a tile big enough not to look repeated)
    try {
      var c = doc.createElement("canvas"); c.width = c.height = 64;
      var g = c.getContext("2d"), seed = 7;
      for (var y = 0; y < 64; y++) for (var x = 0; x < 64; x++) {
        seed = (seed * 16807) % 2147483647;
        var r = seed / 2147483647;
        if (r < 0.12) { g.fillStyle = "rgba(150,110,70,0.045)"; g.fillRect(x, y, 1, 1); }
        else if (r > 0.95) { g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(x, y, 1, 1); }
      }
      return 'url("' + c.toDataURL() + '")';
    } catch (e) { return "none"; }
  })();

  function isLink(u) { return /^https?:\/\//i.test(u || ""); }

  function jobPage(c, d) {
    var head = el("div", "pc-head", c);
    el("div", "pc-job pc-w", head, "JOB No. " + d.job);
    var stamp = el("div", "pc-stamp pc-pop", head);
    var tick = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
    tick.setAttribute("viewBox", "0 0 7 6"); tick.setAttribute("shape-rendering", "crispEdges"); tick.setAttribute("class", "pc-tick");
    tick.setAttribute("aria-hidden", "true");
    var path = doc.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M6 0h1v2H6zM5 2h1v1H5zM4 3h1v1H4zM3 4h1v1H3zM2 5h1v1H2zM1 4h1v1H1zM0 3h1v1H0z");
    tick.appendChild(path);
    stamp.appendChild(tick);
    el("span", "", stamp, "REPAIR COMPLETE");
    var main = el("div", "pc-main", c);
    el("h2", "pc-title pc-w", main, d.title);
    el("div", "pc-tagline pc-w", main, d.tagline);
    el("div", "pc-rule pc-pop", main);
    section(main, "pc-problem", "THE PROBLEM", d.problem);
    section(main, "pc-fix", "THE FIX", d.fix);
    // the hook, as the button at the bottom of the sheet (between the arrows): the one thing to press
    var btn = el("button", "xm-btn pc-btn pc-pop", c.parentNode);
    btn.type = "button";
    var live = isLink(d.link);
    if (live) btn.classList.add("pc-live");
    el("span", "", btn, live ? String(d.hook || "Read the full study").replace(/\s*→\s*$/, "") : "Click here to read");
    var arrow = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
    arrow.setAttribute("viewBox", "0 0 7 5"); arrow.setAttribute("shape-rendering", "crispEdges"); arrow.setAttribute("class", "pc-arrow-ic");
    arrow.setAttribute("aria-hidden", "true");
    var ap = doc.createElementNS("http://www.w3.org/2000/svg", "path");
    ap.setAttribute("d", "M0 2h6v1H0zM4 0h1v1H4zM5 1h1v1H5zM5 3h1v1H5zM4 4h1v1H4z");
    arrow.appendChild(ap);
    btn.appendChild(arrow);
    if (live) btn.addEventListener("click", function () {
      if (typeof trackEvent === "function") trackEvent("click-view-full-study");
      win.open(d.link, "_blank", "noopener");
    });
    else btn.disabled = true;
  }

  // THE PROBLEM / THE FIX: a small coloured label, then the text, numbers in red and words in CAPITALS in bold.
  var MARK = /\d[\d,]*(?:\.\d+)?%?\+?(?:\s+(?:to|or)\s+\d[\d,]*(?:\.\d+)?%?\+?)?|\b[A-Z]{2,}(?:\s+[A-Z]{2,})*\b/g;
  function section(main, cls, label, txt) {
    if (!txt) return;
    var sec = el("div", "pc-sec " + cls, main);
    el("div", "pc-sec-label pc-w", sec, label);
    var p = el("p", "pc-body pc-w", sec);
    var at = 0, m;
    MARK.lastIndex = 0;
    while ((m = MARK.exec(txt))) {
      if (m.index > at) p.appendChild(doc.createTextNode(txt.slice(at, m.index)));
      el(/\d/.test(m[0].charAt(0)) ? "span" : "b", /\d/.test(m[0].charAt(0)) ? "pc-num" : "pc-bold", p, m[0]);
      at = m.index + m[0].length;
    }
    if (at < txt.length) p.appendChild(doc.createTextNode(txt.slice(at)));
  }

  function emptyPage(c) {
    var e = el("div", "pc-empty", c);
    el("p", "pc-pencil", e, "The next project is still undergoing an overhaul. It'll be ready soon.");
  }

  function makeSheet(i) {
    var s = el("div", "pc-sheet");
    box(s, P.x, P.y, P.w, P.h);
    s.style.borderWidth = PC.line + "px";
    s.style.backgroundImage = paperTex;
    s.style.transformOrigin = "50% " + (PC.hinge - P.y) + "px";
    var c = el("div", "pc-content", s);
    var d = PROJECTS[i];
    if (d && !d.empty) jobPage(c, d); else emptyPage(c);
    return s;
  }

  // Long sheets: shrink the problem/fix text, the tagline and the title a step at a time (never below their
  // ...Min, or about 9.5 px on touch); if it still doesn't fit, the writing scrolls.
  function fitText(s) {
    var main = s && s.querySelector(".pc-main");
    if (!main) return;
    var fl = function (min) { return touch ? Math.max(min, Math.ceil(9.5 / L.S)) : min; };
    var v = { s: PC.body, g: PC.tagline, t: PC.title };
    var lo = { s: fl(PC.bodyMin), g: fl(PC.taglineMin), t: PC.titleMin };
    var set = function (n) { main.style.setProperty("--pc-" + n, v[n] + "px"); };
    var over = function () { return main.scrollHeight > main.clientHeight + 1; };
    main.classList.remove("scroll");
    ["s", "g", "t"].forEach(set);
    while (over() && ["s", "g", "t"].some(function (n) { return v[n] > lo[n]; })) {   // all step down together
      ["s", "g"].forEach(function (n) { if (v[n] > lo[n]) { v[n] -= 1; set(n); } });
      if (over() && v.t > lo.t) { v.t -= 2; set("t"); }
    }
    if (over()) main.classList.add("scroll");
  }

  function mount(i, parent, onTop) {
    var s = makeSheet(i);
    if (onTop || !parent.firstChild) parent.appendChild(s); else parent.insertBefore(s, parent.firstChild);
    fitText(s);
    return s;
  }

  function chrome() {
    prev.style.visibility = idx > 0 ? "visible" : "hidden";
    next.style.visibility = idx < N - 1 ? "visible" : "hidden";
    peek.style.display = idx < N - 1 ? "" : "none";
    slivers.textContent = "";
    if (idx > 0) {                                     // the flipped sheets' edges, just above the board, behind the clip
      var h = Math.min(18, 8 + 3 * (idx - 1));
      var sl = el("div", "pc-sliver", slivers);
      box(sl, P.x + 6, PC.boardTop - h + 4, P.w - 12, h);
    }
  }

  // ---------- writing in (only when the clipboard first drops in) ----------
  function writeIn(s) {
    // typed a letter at a time, through every bit of text inside each part (so the red numbers and bold words type in too)
    var parts = [], pops = [].slice.call(s.querySelectorAll(".pc-pop"));
    [].slice.call(s.querySelectorAll(".pc-w")).forEach(function (p) {
      var w = doc.createTreeWalker(p, NodeFilter.SHOW_TEXT, null), n;
      p.style.minHeight = p.offsetHeight + "px";
      while ((n = w.nextNode())) parts.push(n);
    });
    var texts = parts.map(function (p) { return p.data; });
    pops.forEach(function (p) { p.classList.add("pc-hide"); });
    parts.forEach(function (p) { p.data = ""; });
    var total = texts.reduce(function (a, t) { return a + t.length; }, 0), step = Math.max(8, Math.min(26, 1100 / Math.max(1, total)));
    var pi = 0, ci = 0, t = null;
    function done() {
      if (t) clearTimeout(t); t = null; writer = null;
      parts.forEach(function (p, i) { p.data = texts[i]; });
      [].slice.call(s.querySelectorAll(".pc-w")).forEach(function (p) { p.style.minHeight = ""; });
      pops.forEach(function (p, i) { later(function () { p.classList.remove("pc-hide"); p.classList.add("pc-in"); }, 60 * i); });
    }
    function tick() {
      if (dead) return;
      while (pi < parts.length && ci >= texts[pi].length) { pi++; ci = 0; }
      if (pi >= parts.length) { done(); return; }
      ci++;
      parts[pi].data = texts[pi].slice(0, ci);
      t = later(tick, step);
    }
    writer = { finish: done };
    tick();
  }

  // ---------- flipping ----------
  // Next: the top sheet lifts from its bottom edge and swings up over the clip (rotateX about the clip's bottom edge),
  // darkening as its underside turns towards you; it ends behind the clip, leaving a sliver above it.
  function swing(node, from, to, dimFrom, dimTo, done) {
    var finished = false;
    var end = function () { if (finished) return; finished = true; done(); };
    try {
      var a = node.animate([
        { transform: "rotateX(" + from + "deg)", filter: "brightness(" + dimFrom + ")" },
        { transform: "rotateX(" + to + "deg)", filter: "brightness(" + dimTo + ")" }
      ], { duration: PC.flipMs, easing: from === 0 ? "cubic-bezier(.5,0,.75,.4)" : "cubic-bezier(.25,.6,.5,1)", fill: "forwards" });
      a.onfinish = end;
    } catch (e) {}
    later(end, PC.flipMs + 80);     // in case the animation never reports back (background tab)
  }

  // Page 1 shows the bare clipboard; from page 2 on, the flipped one, its fold covering the clip. A quick crossfade between the two:
  // the flipped board waits underneath at full strength (so the board never thins out mid-fade) while the bare one fades off it,
  // and the fold fades in over the sheet.
  function folded(on) {
    var o = on ? "1" : "0", x = on ? "0" : "1";
    if (on) flippedImg.style.opacity = "1"; else later(function () { flippedImg.style.opacity = "0"; }, PC.foldMs);
    [[foldImg, o], [boardImg, x], [clipImg, x], [shadow, x]].forEach(function (p) {
      var e = p[0], from = getComputedStyle(e).opacity;
      e.style.opacity = p[1];
      try { e.animate([{ opacity: from }, { opacity: p[1] }], { duration: PC.foldMs, easing: "linear" }); } catch (err) {}
    });
  }

  function turnNext() {
    if (busy || writer || idx >= N - 1) return;
    busy = true;
    var top = cur;
    cur = mount(idx + 1, stack);          // underneath
    fly.appendChild(top);                 // lifted above the clip
    idx++;
    peek.style.display = idx < N - 1 ? "" : "none";
    swing(top, 0, 92, 1, 0.62, function () {
      if (idx === 1) {                      // first flip: the sheet settles into the fold
        folded(true);
        try { top.animate([{ opacity: 1 }, { opacity: 0 }], { duration: PC.foldMs, fill: "forwards" }); } catch (e) {}
        later(function () { top.remove(); }, PC.foldMs);
      } else top.remove();
      chrome(); busy = false;
    });
  }

  function turnPrev() {
    if (busy || writer || idx <= 0) return;
    busy = true;
    var under = cur;
    idx--;
    var s = mount(idx, fly);               // comes back down over the clip
    chrome();
    peek.style.display = "none";
    var down = function () { swing(s, 92, 0, 0.62, 1, function () {
      under.remove();
      s.getAnimations().forEach(function (a) { a.cancel(); });
      stack.appendChild(s); cur = s;
      chrome(); busy = false;
    }); };
    if (idx === 0) {                        // back to page 1: the fold lifts off the clip first, then the sheet comes down
      s.style.visibility = "hidden";
      folded(false);
      later(function () { s.style.visibility = ""; down(); }, PC.foldMs);
    } else down();
  }

  function go(dir) {
    if (closing) return;
    if (writer) { writer.finish(); return; }
    if (dir > 0) turnNext(); else turnPrev();
  }

  function close() {
    if (closing) return;
    closing = true;
    root.classList.add("pc-out");
    later(function () { if (opts.onClose) opts.onClose(); }, 200);
  }

  // ---------- input ----------
  prev.addEventListener("click", function () { go(-1); });
  next.addEventListener("click", function () { go(1); });
  closeBtn.addEventListener("click", close);
  holder.addEventListener("click", function (e) { if (writer && !(e.target.closest && e.target.closest("button"))) writer.finish(); });

  var tx = null, ty = null;
  function onTouchStart(e) { var t = e.touches[0]; tx = t.clientX; ty = t.clientY; }
  function onTouchEnd(e) {
    if (tx == null) return;
    var t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty;
    tx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) go(dx < 0 ? 1 : -1);   // swipe left = next sheet
  }
  root.addEventListener("touchstart", onTouchStart, { passive: true });
  root.addEventListener("touchend", onTouchEnd);

  var resizeT = null;
  function onResize() {
    clearTimeout(resizeT);
    resizeT = later(function relayout() {
      if (busy) { resizeT = later(relayout, 120); return; }
      place();
      if (cur && !writer) fitText(cur);
    }, 60);
  }
  win.addEventListener("resize", onResize);

  // ---------- open: no cover, it drops in on sheet 1 with a small bounce, then the writing goes on ----------
  place();
  cur = mount(0, stack);
  chrome();
  var started = false;
  function start() {
    if (started || dead) return;
    started = true;
    fitText(cur);
    writeIn(cur);
  }
  try {
    holder.animate([
      { transform: "translateY(-46px)", opacity: 0 },
      { transform: "translateY(0)", opacity: 1, offset: 0.55 },
      { transform: "translateY(-9px)", offset: 0.78 },
      { transform: "translateY(0)" }
    ], { duration: PC.dropMs, easing: "ease-out" });
  } catch (e) {}
  // The fonts only download once something uses them, so text measured before then is too wide: wait for them (briefly).
  var fontsReady = doc.fonts && doc.fonts.load ? Promise.all(["30px VT323", "700 56px Silkscreen", "16px 'Press Start 2P'"].map(function (f) {
    return doc.fonts.load(f).catch(function () {});
  })) : Promise.resolve();
  later(function () { fontsReady.then(function () { start(); }); }, PC.dropMs);
  later(start, PC.dropMs + 1500);

  return {
    key: function (e) {
      var k = e.key, onButton = doc.activeElement && doc.activeElement.tagName === "BUTTON" && root.contains(doc.activeElement);
      if (k === "Escape") { e.preventDefault(); close(); }
      else if (k === "ArrowRight") { e.preventDefault(); go(1); }
      else if (k === "ArrowLeft") { e.preventDefault(); go(-1); }
      else if ((k === "Enter" || k === " ") && !onButton && writer) { e.preventDefault(); writer.finish(); }
    },
    destroy: function () {
      dead = true;
      timers.forEach(clearTimeout);
      win.removeEventListener("resize", onResize);
      root.remove();
    }
  };
}
