// ===== THE EXPERIENCE MENU =====
// Opens after the spiral when the player says "Yes" at the café counter (Experience building).
// Edit the dishes here: one page per entry, in this order. `logo` is a key of EXPERIENCE_LOGOS below.
var EXPERIENCE_MENU = [
  {
    no: "01",
    logo: "wedogood",
    dish: "WEDOGOOD",
    dates: "SEP 2025 – PRESENT",
    role: "Partnerships & Growth",
    about: "A social impact platform connecting skilled volunteers and corporate CSR programmes with nonprofits.",
    bullets: [
      "Owned B2B and CSR partnerships from pitch to close, building a pipeline that contributes 1/3 of total revenue.",
      "Shaped the go-to-market approach: packaged mentoring, volunteering and NGO support into tiered offers.",
      "Built a segmentation framework for lead generation and tailored pitches.",
      "Set up a generative AI workflow that automates company research and drafts personalised outreach.",
      "Designed and led learning sessions for NGO staff on using AI for fundraising and partnerships."
    ]
  },
  {
    no: "02",
    logo: "brownrice",
    dish: "BROWNRICE CAPITAL",
    dates: "APR – JUL 2025",
    role: "Research Analyst & Sales",
    about: "A leading crypto market maker providing liquidity solutions across various digital assets.",
    bullets: [
      "Wrote research reports on crypto markets to support market-making decisions.",
      "Brought in over $60,000 in client business through targeted prospecting and customised pitches."
    ]
  },
  {
    no: "03",
    logo: "pyor",
    dish: "PYOR EDGE",
    dates: "MAY – JUL 2024",
    role: "Marketing Analyst",
    about: "A firm accelerating institutional participation in Web3 with high-fidelity insights.",
    bullets: [
      "Turned crypto market data into charts and content for clients and investors.",
      "Helped grow social media engagement 10x, with posts reaching over 50K views.",
      "Organised educational and showcase events for the Web3 community."
    ]
  },
  {
    no: "04",
    logo: "boopin",
    dish: "BOOPIN",
    dates: "MAR – APR 2024",
    role: "Market Research & Creative Intern",
    about: "A digital marketing agency offering online advertising and data-driven marketing solutions.",
    bullets: [
      "Ran primary market research, including risk evaluation across retail industries, to guide client projects.",
      "Suggested and implemented growth ideas, and created promotional content using Adobe Creative Cloud."
    ]
  }
];

// Company logos (not pixel art: drawn with smooth scaling, on a small cream card, exactly as supplied).
var EXPERIENCE_LOGOS = {
  wedogood:  { src: "./assets/logo-wedogood.png",  alt: "WeDoGood logo" },
  brownrice: { src: "./assets/logo-brownrice.png", alt: "Brownrice Capital logo" },
  pyor:      { src: "./assets/logo-pyor.png",      alt: "PYOR Edge logo" },
  boopin:    { src: "./assets/logo-boopin.png",    alt: "Boopin logo" }
};

// The art: closed cover and blank inner page, the same size, backgrounds cut out. Every number below is in the art's own
// pixels ("units"); the whole book is then scaled to the window with nearest-neighbour sampling so it stays crisp.
var XM = {
  cover: "./assets/experience-menu-cover.png",
  page: "./assets/experience-menu-page.png",
  w: 1184, h: 835,
  spineX: 92,                                  // where the spine meets the board: the cover and the pages hinge here
  slice: { t: 180, r: 104, b: 255, l: 180 },   // 9-slice of the page: the corners keep the ornaments and the spine's gold bands
  inset: { t: 80, r: 76, b: 128, l: 150 },     // the writing area, inside the green border
  bullet: 30, bulletMin: 20,                   // bullet text size, and how far auto-fit may shrink it
  coverMs: 500, turnMs: 400
};
var XM_NUMBERS = /(\b\d+\/\d+\b|₹\s?\d[\d,.]*(?:\s?(?:lakh|crore))?|\$\d[\d,.]*\+?|\b\d+(?:\.\d+)?[xX]\b|\b\d+(?:\.\d+)?K\b\+?)/g;

// Builds the menu on top of the page, sized to fit inside the café scene (on black, once the spiral has closed).
// opts: { mobile: true for touch devices, onClose: called once the menu should go away }
// Returns { key(e), destroy() }.
function createExperienceMenu(opts) {
  opts = opts || {};
  var doc = document, win = window;
  var N = EXPERIENCE_MENU.length;
  var idx = -1;                 // -1 = closed cover, 0..N-1 = the dishes, N = "more dishes coming soon"
  var busy = false, closing = false, dead = false;
  var timers = [], L = null, cur = null;
  var touch = !!(win.DEVICE && win.DEVICE.touch);   // phones and tablets (js/device.js): bigger text and tap targets via css/touch.css
  var pageImg = new Image();
  pageImg.src = XM.page;

  function el(tag, cls, parent, text) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function later(fn, ms) { var t = setTimeout(function () { if (!dead) fn(); }, ms); timers.push(t); return t; }
  function two(n) { return (n < 10 ? "0" : "") + n; }

  var root = el("div", "xm-root", doc.body);
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "The Experience Menu");
  var box = el("div", "xm-box", root);                 // the open book (css px)
  var book = el("div", "xm-book", box);                // the same, in art units, scaled
  var stack = el("div", "xm-stack", book);             // pages; perspective for the page turns
  var coverBox = el("div", "xm-cover-box", root);
  var cover = el("div", "xm-cover", coverBox);
  el("div", "xm-cover-spine", cover);
  var board = el("div", "xm-cover-board", cover);
  el("div", "xm-banner", board, "THE EXPERIENCE MENU");
  var prompt = el("button", "xm-prompt", root, opts.mobile ? "TAP TO OPEN" : "PRESS ENTER TO OPEN");
  prompt.type = "button";
  var closeBtn = el("button", "xm-close", root, "X");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", "Close the menu");

  // ---------- layout ----------
  function measure() {
    // it fits inside the game's scene (the café), never past it into the black bars around it
    var sc = doc.querySelector(".game-root"), R = sc ? sc.getBoundingClientRect() : null;
    if (!R || R.width < 50 || R.height < 50) R = { left: 0, top: 0, width: win.innerWidth, height: win.innerHeight };
    var vw = R.width, vh = R.height, ox = R.left, oy = R.top;
    var m = Math.max(10, Math.round(Math.min(vw, vh) * 0.03));
    var promptH = Math.max(30, Math.round(vh * 0.065));
    var aw = vw - 2 * m, ah = vh - 2 * m - promptH;
    var fit = Math.min(aw / XM.w, ah / XM.h);
    var o = { vw: vw, vh: vh, ox: ox, oy: oy, m: m, promptH: promptH, Sc: fit };
    if (fit >= 0.55 || (touch && win.innerWidth > win.innerHeight)) {          // a phone held sideways keeps the laptop shape too
      // big enough: the page keeps the art's exact shape and size, the cover sits right on top of it
      o.compact = false; o.S = fit; o.F = 1; o.W = XM.w; o.H = XM.h;
      o.bw = XM.w * fit; o.bh = XM.h * fit;
      o.bx = Math.round(ox + (vw - o.bw) / 2); o.by = Math.round(oy + m + (ah - o.bh) / 2);
      o.cx = o.bx; o.cy = o.by;
    } else {
      // small scenes: the page fills the scene (its frame drawn smaller) so the text stays readable
      o.compact = true; o.F = 0.6;
      o.S = Math.min(0.6, aw / 560, Math.max(0.5, (vh - 2 * m) / 740));
      o.bw = aw; o.bh = vh - 2 * m; o.W = o.bw / o.S; o.H = o.bh / o.S;
      o.bx = Math.round(ox + m); o.by = Math.round(oy + m);
      o.cx = Math.round(ox + (vw - XM.w * fit) / 2); o.cy = Math.round(oy + m + (ah - XM.h * fit) / 2);
    }
    o.stacked = o.W < 900;       // too narrow for logo + text side by side: the logo goes on top
    return o;
  }

  function place() {
    L = measure();
    box.style.left = L.bx + "px"; box.style.top = L.by + "px";
    box.style.width = L.bw + "px"; box.style.height = L.bh + "px";
    book.style.width = L.W + "px"; book.style.height = L.H + "px";
    book.style.transform = "scale(" + L.S + ")";
    var cw = XM.w * L.Sc, ch = XM.h * L.Sc;
    coverBox.style.left = L.cx + "px"; coverBox.style.top = L.cy + "px";
    coverBox.style.width = cw + "px"; coverBox.style.height = ch + "px";
    cover.style.transform = "scale(" + L.Sc + ")";
    prompt.style.left = Math.round(L.cx + cw / 2) + "px";
    prompt.style.top = Math.round(L.cy + ch + L.promptH * 0.15) + "px";
    prompt.style.fontSize = Math.max(10, Math.min(18, Math.round(18 * L.Sc / 0.9))) + "px";
    root.style.setProperty("--u", (1 / L.S).toFixed(4));     // touch CSS: art units per screen px (pages), so text can stay >= 12 px
    root.style.setProperty("--uc", (1 / L.Sc).toFixed(4));   // the same for the cover
    var size = touch ? Math.max(14, Math.round(44 * L.S))           // touch: the laptop proportion; the tap area is 44 px (css/touch.css)
      : Math.round(Math.max(32, Math.min(44, 44 * L.S)));
    var x = L.bx + (L.W - 6 * L.F) * L.S - size / 2, y = L.by + 22 * L.F * L.S - size / 2;
    closeBtn.style.width = closeBtn.style.height = size + "px";
    closeBtn.style.fontSize = Math.round(size * 0.34) + "px";
    closeBtn.style.left = Math.round(Math.max(L.ox + 4, Math.min(L.ox + L.vw - size - 4, x))) + "px";
    closeBtn.style.top = Math.round(Math.max(L.oy + 4, y)) + "px";
  }

  // ---------- pages ----------
  function addNumbers(parent, text) {
    var last = 0;
    text.replace(XM_NUMBERS, function (m, _g, at) {
      if (at > last) parent.appendChild(doc.createTextNode(text.slice(last, at)));
      el("span", "xm-num", parent, m);
      last = at + m.length;
      return m;
    });
    if (last < text.length) parent.appendChild(doc.createTextNode(text.slice(last)));
  }

  function navRow(c, i) {
    var n = el("div", "xm-nav", c);
    var prev = el("button", "xm-arrow", n, "◀");
    prev.type = "button";
    prev.setAttribute("aria-label", i === 0 ? "Close the cover" : "Previous page");
    prev.addEventListener("click", function () { go(-1); });
    el("div", "xm-count", n, i < N ? two(i + 1) + " / " + two(N) : "");
    var next = el("button", "xm-arrow", n, "▶");
    next.type = "button";
    next.setAttribute("aria-label", "Next page");
    if (i >= N) next.style.visibility = "hidden";
    next.addEventListener("click", function () { go(1); });
  }

  function dishPage(c, d, i) {
    var main = el("div", "xm-main" + (L.stacked ? " stacked" : ""), c);
    var left = el("div", "xm-left", main);
    var card = el("div", "xm-logo", left);
    var lg = EXPERIENCE_LOGOS[d.logo];
    if (lg) { var im = el("img", "", card); im.src = lg.src; im.alt = lg.alt; im.draggable = false; }
    el("div", "xm-logo-shadow", left);
    var right = el("div", "xm-right", main);
    el("div", "xm-no", right, "No. " + d.no);
    var row = el("div", "xm-dishrow", right);
    el("h2", "xm-dish", row, d.dish);
    el("span", "xm-leader", row);
    el("span", "xm-dates", row, d.dates);
    el("div", "xm-role", right, d.role);
    el("div", "xm-about", right, d.about);
    el("div", "xm-rule", right);
    el("div", "xm-ing-label", right, "INGREDIENTS:");        // the breakdown of the work is the dish's ingredients
    var ul = el("ul", "xm-bullets", right);
    (d.bullets || []).forEach(function (b) {
      var li = el("li", "", ul);
      el("span", "xm-dot", li, "•");
      addNumbers(el("span", "", li), b);
    });
    navRow(c, i);
  }

  function endPage(c) {
    var end = el("div", "xm-end", c);
    el("p", "xm-end-text", end, "That's the menu for now.");
    el("p", "xm-end-text", end, "More dishes coming soon.");
    var b = el("button", "xm-btn", end, "Back to the café");
    b.type = "button";
    b.addEventListener("click", close);
    navRow(c, N);
  }

  function makePage(i) {
    var p = el("div", "xm-page");
    p.style.width = L.W + "px"; p.style.height = L.H + "px";
    p.style.setProperty("--hinge", XM.spineX * L.F + "px");
    var f = el("div", "xm-frame", p), F = L.F;
    if (!L.compact) f.style.backgroundImage = 'url("' + XM.page + '")';   // the art exactly as it is
    else drawFrame(f);                                                  // re-shaped to the screen
    var pad = L.compact ? 16 : 0, ins = XM.inset;
    var c = el("div", "xm-content", p);
    c.style.left = ins.l * F + pad + "px"; c.style.right = ins.r * F + pad + "px";
    c.style.top = ins.t * F + pad + "px"; c.style.bottom = ins.b * F + pad * 0.5 + "px";
    if (i < N) dishPage(c, EXPERIENCE_MENU[i], i); else endPage(c);
    return p;
  }

  // Small screens: the page art as a 9-slice (corners as drawn, edges and paper stretched, frame drawn at F), painted into a
  // canvas in whole device pixels with smoothing off. (CSS border-image leaves faint seams between the slices.)
  function drawFrame(f) {
    var dpr = win.DEVICE ? win.DEVICE.dpr() : (win.devicePixelRatio || 1), k = L.S * dpr, s = XM.slice, F = L.F;
    var Wd = Math.round(L.W * k), Hd = Math.round(L.H * k);
    var cv = el("canvas", "xm-frame-cv", f);
    cv.width = Wd; cv.height = Hd;
    var paint = function () {
      var c = cv.getContext("2d");
      c.imageSmoothingEnabled = false;
      var sx = [0, s.l, XM.w - s.r, XM.w], sy = [0, s.t, XM.h - s.b, XM.h];
      var dx = [0, Math.round(s.l * F * k), Wd - Math.round(s.r * F * k), Wd];
      var dy = [0, Math.round(s.t * F * k), Hd - Math.round(s.b * F * k), Hd];
      for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++)
        c.drawImage(pageImg, sx[i], sy[j], sx[i + 1] - sx[i], sy[j + 1] - sy[j], dx[i], dy[j], dx[i + 1] - dx[i], dy[j + 1] - dy[j]);
    };
    if (pageImg.complete && pageImg.naturalWidth) paint(); else pageImg.addEventListener("load", function () { if (!dead) paint(); });
  }

  // Long pages: shrink the bullet text a step at a time until it fits, never below 13 css px; then the text scrolls.
  // A one-word name too wide to share its line with the dates (narrow screens): the dates drop to the next line.
  function fitText(p) {
    var row = p && p.querySelector(".xm-dishrow"), dish = row && row.querySelector(".xm-dish");
    if (row) { row.classList.remove("wrap"); if (dish.scrollWidth > dish.clientWidth + 1) row.classList.add("wrap"); }
    var right = p && p.querySelector(".xm-right");
    if (!right) return;
    var size = XM.bullet;
    right.classList.remove("scroll");
    right.style.setProperty("--xm-b", size + "px");
    var floor = touch ? Math.ceil(9.5 / L.S) : Math.max(XM.bulletMin, Math.ceil(13 / L.S));   // touch: about 9.5 px at the least
    while (right.scrollHeight > right.clientHeight + 1 && size > floor) {
      size -= 1;
      right.style.setProperty("--xm-b", size + "px");
    }
    if (right.scrollHeight > right.clientHeight + 1) right.classList.add("scroll");
  }

  function mount(i, onTop) {
    var p = makePage(i);
    if (onTop || !stack.firstChild) stack.appendChild(p); else stack.insertBefore(p, stack.firstChild);
    fitText(p);
    return p;
  }

  // ---------- turning ----------
  function flip(node, from, to, ms, done) {
    var finished = false;
    var end = function () { if (finished) return; finished = true; node.style.transform = "rotateY(" + to + "deg)"; done(); };
    try { node.getAnimations().forEach(function (a) { a.cancel(); }); } catch (e) {}
    node.style.transform = "rotateY(" + from + "deg)";
    try {
      var a = node.animate([{ transform: "rotateY(" + from + "deg)" }, { transform: "rotateY(" + to + "deg)" }],
        { duration: ms, easing: "cubic-bezier(.45,.05,.35,1)", fill: "forwards" });
      a.onfinish = end;
    } catch (e) {}
    later(end, ms + 80);      // in case the animation never reports back (background tab)
  }

  function hinge(node) { node.classList.add("turning"); node.style.clipPath = "inset(0 0 0 " + XM.spineX * L.F + "px)"; }

  function openCover() {
    if (idx !== -1 || busy) return;
    busy = true; idx = 0;
    cur = mount(0);
    box.classList.add("on");
    if (L.compact) box.classList.add("fade-in");
    prompt.classList.add("gone");
    flip(board, 0, -180, XM.coverMs, function () {
      coverBox.classList.add("gone");
      box.classList.remove("fade-in");
      busy = false;
    });
  }

  function closeCover() {
    if (idx !== 0 || busy) return;
    busy = true; idx = -1;
    coverBox.classList.remove("gone");
    if (L.compact) box.classList.add("fade-out");
    flip(board, -180, 0, XM.coverMs, function () {
      stack.textContent = ""; cur = null;
      box.classList.remove("on", "fade-out");
      prompt.classList.remove("gone");
      busy = false;
    });
  }

  function turnNext() {
    if (busy || idx < 0 || idx >= N) return;
    busy = true;
    var old = cur;
    cur = mount(idx + 1);        // underneath
    idx++;
    hinge(old);
    flip(old, 0, -180, XM.turnMs, function () { old.remove(); busy = false; });
  }

  function turnPrev() {
    if (busy || idx <= 0) return;
    busy = true;
    var old = cur, p = mount(idx - 1, true);   // on top, swung over from the left
    idx--;
    hinge(p);
    flip(p, -180, 0, XM.turnMs, function () {
      old.remove();
      p.classList.remove("turning"); p.style.clipPath = ""; p.style.transform = "";
      cur = p; busy = false;
    });
  }

  function go(dir) {
    if (busy || closing) return;
    if (dir > 0) { if (idx === -1) openCover(); else if (idx < N) turnNext(); }
    else if (idx === 0) closeCover();
    else if (idx > 0) turnPrev();
  }

  function close() {
    if (closing) return;
    closing = true;
    root.classList.add("xm-out");
    later(function () { if (opts.onClose) opts.onClose(); }, 200);
  }

  // ---------- input ----------
  board.addEventListener("click", function () { go(1); });
  prompt.addEventListener("click", function () { go(1); });
  closeBtn.addEventListener("click", close);

  var tx = null, ty = null;
  function onTouchStart(e) { var t = e.touches[0]; tx = t.clientX; ty = t.clientY; }
  function onTouchEnd(e) {
    if (tx == null) return;
    var t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty;
    tx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) go(dx < 0 ? 1 : -1);   // swipe left = next page
  }
  root.addEventListener("touchstart", onTouchStart, { passive: true });
  root.addEventListener("touchend", onTouchEnd);

  var resizeT = null;
  function onResize() {
    clearTimeout(resizeT);
    resizeT = later(function relayout() {
      if (busy) { resizeT = later(relayout, 120); return; }
      place();
      if (idx >= 0) { stack.textContent = ""; cur = mount(idx); }
    }, 60);
  }
  win.addEventListener("resize", onResize);

  place();
  // The page fonts only download once something uses them, so text measured before then is too wide: load them up
  // front, and fit the open page again when they arrive.
  function refit() { if (dead) return; if (busy) { later(refit, 120); return; } if (cur) fitText(cur); }
  if (doc.fonts && doc.fonts.load) {
    Promise.all(["30px VT323", "italic 30px VT323", "700 40px Silkscreen", "14px 'Press Start 2P'"].map(function (f) {
      return doc.fonts.load(f).catch(function () {});
    })).then(refit);
  }

  return {
    key: function (e) {
      var k = e.key, onButton = doc.activeElement && doc.activeElement.tagName === "BUTTON" && root.contains(doc.activeElement);
      if (k === "Escape") { e.preventDefault(); close(); }
      else if (k === "ArrowRight") { e.preventDefault(); go(1); }
      else if (k === "ArrowLeft") { e.preventDefault(); go(-1); }
      else if ((k === "Enter" || k === " ") && !onButton) {
        if (idx === -1) { e.preventDefault(); go(1); }
        else if (idx === N) { e.preventDefault(); close(); }
      }
    },
    destroy: function () {
      dead = true;
      timers.forEach(clearTimeout);
      win.removeEventListener("resize", onResize);
      root.remove();
    }
  };
}
