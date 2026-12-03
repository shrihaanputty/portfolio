// Village Map — the view.
// Every frame of the game is drawn from the values Village.renderVals() returns (js/village-logic.js).
// Holes in the design ({{name}}) read v.name; repeated blocks map over a list; optional blocks are `cond ? [...] : null`.

var h = React.createElement;

// A style string with live values ("left: 12px; top: 40px") -> a React style object. Cached per string.
var CSS_CACHE = new Map();
function css(text) {
  var hit = CSS_CACHE.get(text);
  if (hit) return hit;
  var o = {};
  text.split(";").forEach(function (decl) {
    var at = decl.indexOf(":");
    if (at < 0) return;
    var k = decl.slice(0, at).trim(), val = decl.slice(at + 1).trim();
    if (!k) return;
    o[k.indexOf("--") === 0 ? k : k.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); })] = val;
  });
  if (CSS_CACHE.size > 4000) CSS_CACHE.clear();
  CSS_CACHE.set(text, o);
  return o;
}

// Give a repeated element (or group of elements) a React key.
function keyed(el, key) {
  if (Array.isArray(el)) return h(React.Fragment, { key: key }, el);
  return el && React.isValidElement(el) ? React.cloneElement(el, { key: key }) : el;
}

// About-me copy is set one letter per span so the page can reveal it letter by letter:
// <span class="ab-wd"><span class="c">w</span>…</span> per word, highlights wrapped in .hl-o / .hl-y.
var BR = { br: true };
function o(text) { return { hl: "hl-o", text: text }; }
function y(text) { return { hl: "hl-y", text: text }; }
function abWords(text) {
  return text.split(/( )/).filter(function (s) { return s !== ""; }).map(function (w) {
    if (w === " ") return " ";
    return h("span", { className: "ab-wd" }, w.split("").map(function (ch, i) { return h("span", { className: "c", key: i }, ch); }));
  });
}
function abLine() {
  var out = [];
  [].slice.call(arguments).forEach(function (seg) {
    if (seg === BR) out.push(h("br"));
    else if (typeof seg === "string") out.push.apply(out, abWords(seg));
    else out.push(h("span", { className: seg.hl }, abWords(seg.text)));
  });
  return out.map(function (el, i) { return keyed(el, i); });
}

function renderVillage(v) {
  return (
  h("div", { className: "game-root", tabIndex: "-1", style: { "position": "relative", "width": "1920px", "height": "1080px", "overflow": "hidden", "background": "#6fc490", "boxSizing": "border-box", "outline": "none" } },
    h("img", { src: v.villageBg, alt: "Top-down pixel art village map with six buildings connected by dirt paths, surrounded by forest, with train tracks and red passenger coaches on the right", style: { "position": "absolute", "left": "0", "top": "0", "width": "1920px", "height": "1080px", "display": "block", "imageRendering": "pixelated", "userSelect": "none", "pointerEvents": "none" } }),
    h("div", { className: "walk-layer", onClick: v.bgClick }),
    (v.buildings || []).map(function (b, i) {
      return keyed(h("button", { className: "doorbtn", "aria-label": b.label, disabled: v.navLocked, style: css(`left: ${b.left}px; top: ${b.top}px; width: ${b.w}px; height: ${b.h}px;`), onClick: b.onClick }), b && b.key != null ? b.key : i);
    }),
    h("div", { className: `sign ${v.nearTL}`, style: { "left": "831px", "top": "156px", "color": "#60c0a0" } }, "EXPERIENCE"),
    h("div", { className: `sign ${v.nearTR}`, style: { "left": "1359px", "top": "234px", "color": "#50b0c9" } }, "ABOUT ME"),
    h("div", { className: `sign ${v.nearBR}`, style: { "left": "567px", "top": "651px", "color": "#8aa8f5", "textAlign": "center", "lineHeight": "22px" } },
      "SHRIHAAN'S",
      h("br", null),
      "DOJO"
    ),
    h("div", { className: `sign ${v.nearRX}`, style: { "left": "1731px", "top": "728px", "color": "#c79cf2" } }, "CONTACT ME"),
    h("div", { className: `sign ${v.nearLX}`, style: { "left": "366px", "top": "372px", "color": "#f0806e", "textAlign": "center", "lineHeight": "22px" } },
      "SHRIHAAN'S",
      h("br", null),
      "HOT TAKES"
    ),
    h("div", { className: `sign ${v.nearBL}`, style: { "left": "1095px", "top": "738px", "color": "#60c0a0" } }, "PROJECTS"),
    (v.doorHints || []).map(function (hItem, i) {
      return keyed(h("div", { className: "door-hint", style: css(`left: ${hItem.x}px; top: ${hItem.y}px;`), "aria-hidden": "true" }, "▲"), hItem && hItem.key != null ? hItem.key : i);
    }),
    v.signBang ? [
      h("div", { className: "sign-bang", style: { "left": "636px", "top": "388px" }, "aria-hidden": "true" }, "!")
    ] : null,
    v.soonOn ? [
      h("div", { className: "soon-bubble", style: css(`left: ${v.soonX}px; top: ${v.soonY}px;`) }, "Coming soon!")
    ] : null,
    v.dbgOn ? [
      h("canvas", { className: "dbg-cv", width: "1920", height: "1080" }),
      h("div", { className: "dbg-tag" },
        "DEBUG: CLICK A TILE TO FLIP IT · P = COPY THE MAP · G = CLOSE",
        h("br", null),
        v.dbgMsg
      )
    ] : null,
    v.moveHintOn ? [
      h("div", { className: `move-hint ${v.moveHintCls}` }, v.moveHintText)
    ] : null,
    h("div", { className: "vdepth" },
      (v.vFront || []).map(function (f, i) {
        return keyed(h("div", { className: `vfront ${f.cls}`, style: css(`left: ${f.x}px; top: ${f.y}px; width: ${f.w}px; height: ${f.h}px; background-image: url(${f.img}); background-size: 1920px 1080px; background-position: ${f.bx}px ${f.by}px; z-index: ${f.base};`) }), f && f.key != null ? f.key : i);
      }),
      h("div", { className: "noticepost", style: { "left": "636px", "top": "500px", "zIndex": "500" } },
        h("div", { className: "noticepost-board" }, v.noticeLabel),
        h("div", { className: "noticepost-post" })
      ),
      v.markOn ? [
        h("div", { className: `walk-mark ${v.markCls}`, style: css(`left: ${v.markX}px; top: ${v.markY}px;`) })
      ] : null,
      v.visible ? [
        h("div", { style: css(`position: absolute; left: 0; top: 0; transform: translate(${v.dogX}px, ${v.dogY}px); z-index: ${v.dogZ}; pointer-events: none;`) }, h("div", { className: "spr-host", "data-spr": "vdog" })),
        h("div", { role: "img", "aria-label": "Chibi trainer character", style: css(`position: absolute; left: 0; top: 0; transform: translate(${v.charX}px, ${v.charY}px); z-index: ${v.charZ}; pointer-events: none;`) }, h("div", { className: "spr-host", "data-spr": "vchar" }))
      ] : null
    ),
    h("div", { className: "hud", style: { "position": "absolute", "zIndex": "20", "left": "16px", "top": "14px", "padding": "10px 14px", "background": "rgba(30, 26, 20, 0.55)", "color": "#fdf6e3", "fontSize": "10px", "lineHeight": "1.6", "borderRadius": "8px", "pointerEvents": "none" } }, v.hudText),
    h("button", { className: "burger", "aria-label": "Open menu", "aria-expanded": v.menuOpen, onClick: v.openMenu },
      h("span", { className: "burger-bar" }),
      h("span", { className: "burger-bar" }),
      h("span", { className: "burger-bar" })
    ),
    v.menuOpen ? [
      h("div", { className: "menu-scrim", onClick: v.closeMenu })
    ] : null,
    h("nav", { className: `menu-panel ${v.menuClass}`, "aria-label": "Site menu" },
      h("button", { className: "menu-close", "aria-label": "Close menu", onClick: v.closeMenu }, "×"),
      h("button", { className: "menu-link", onClick: v.goAbout }, "ABOUT ME"),
      h("button", { className: "menu-link", onClick: v.goExperience }, "EXPERIENCE"),
      h("button", { className: "menu-link", onClick: v.goProjects }, "PROJECTS"),
      h("button", { className: "menu-link", onClick: v.goContact }, "CONTACT ME"),
      h("button", { className: "menu-link", onClick: v.goHotTakes }, "SHRIHAAN'S HOT TAKES"),
      h("button", { className: "menu-link", onClick: v.goDojo }, "SHRIHAAN'S DOJO"),
      h("button", { className: "menu-link", onClick: v.goFinePrint }, "FINE PRINT")
    ),
    v.houseModalOpen ? [
      h("section", { className: "subpage", "aria-label": v.pageTitle },
        v.hasPageBg ? [
          h("img", { className: "subpage-bg", src: v.pageBg, alt: v.pageBgAlt })
        ] : null,
        v.liftOn ? [
          h("img", { className: "garage-lift", src: v.liftSrc, alt: "", "aria-hidden": "true" })
        ] : null,
        v.aboutOn ? [
          h("img", { className: "about-npc", src: "./assets/8b7f004a67fd998ce960e97b13df9b42.png", alt: "Pixel art mother with her brown hair in buns, gold earrings, a cream floral kurta and a maroon dupatta, standing beside the dining table" })
        ] : null,
        v.cafeNpcOn ? [
          h("img", { className: "cafe-npc", src: "./assets/06ce6a3ecf5e011b3c81eafb67c03cd3.png", alt: "Pixel art cafe clerk with brown hair and a black vest standing behind the counter" })
        ] : null,
        v.cafeOn ? [
          v.inWalkOn ? [
            h("div", { className: "walk-layer in", onClick: v.inClick })
          ] : null,
          v.inMarkOn ? [
            h("div", { className: `walk-mark in ${v.markCls}`, style: css(`left: ${v.markX}px; top: ${v.markY}px;`) })
          ] : null,
          h("div", { className: "cafe-sprites" },
            h("div", { style: css(`position: absolute; left: 0; top: 0; transform: translate(${v.cafeDogX}px, ${v.cafeDogY}px); z-index: ${v.cafeDogZ}; pointer-events: none;`) }, h("div", { className: "spr-host", "data-spr": "hdog" })),
            h("div", { role: "img", "aria-label": "Chibi trainer character", style: css(`position: absolute; left: 0; top: 0; transform: translate(${v.cafeCharX}px, ${v.cafeCharY}px); z-index: ${v.cafeCharZ}; pointer-events: none;`) }, h("div", { className: "spr-host", "data-spr": "hchar" }))
          ),
          v.inDbgOn ? [
            h("canvas", { className: "dbg-cv in", width: "1920", height: "1080" }),
            h("div", { className: "dbg-tag in" },
              "DEBUG: CLICK A TILE TO FLIP IT · P = COPY THE MAP · G = CLOSE",
              h("br", null),
              v.dbgMsg
            )
          ] : null,
          v.npcBangOn ? [
            h("div", { className: "dojo-bang", style: css(`left: ${v.bangX}px; top: ${v.bangY}px;`), "aria-hidden": "true" }, "!")
          ] : null,
          v.clipPopOn ? [
            h("svg", { className: "clip-pop", style: css(`left: ${v.popX}px; top: ${v.popY}px;`), viewBox: "0 0 10 12", shapeRendering: "crispEdges", "aria-hidden": "true" },
              h("rect", { x: "0", y: "1", width: "10", height: "11", fill: "#1c120c" }),
              h("rect", { x: "1", y: "2", width: "8", height: "9", fill: "#b5683a" }),
              h("rect", { x: "2", y: "3", width: "6", height: "7", fill: "#feecd4" }),
              h("rect", { x: "3", y: "5", width: "4", height: "1", fill: "#8a6e52" }),
              h("rect", { x: "3", y: "7", width: "3", height: "1", fill: "#8a6e52" }),
              h("rect", { x: "3", y: "0", width: "4", height: "3", fill: "#1c120c" }),
              h("rect", { x: "4", y: "1", width: "2", height: "1", fill: "#a8a29c" })
            )
          ] : null,
          v.showCatchOn ? [
            h("div", { className: "speech-catch", onClick: v.skipShow })
          ] : null,
          v.sideBangOn ? [
            h("div", { className: "dojo-bang", style: css(`left: ${v.sideX}px; top: ${v.sideBangY}px;`), "aria-hidden": "true" }, "!")
          ] : null,
          v.sideSayOn ? [
            h("div", { className: "speech-anchor", style: css(`left: ${v.sideX}px; top: ${v.sideSayY}px; pointer-events: none;`) },
              h("div", { className: "cafe-dialog speech-bubble", role: "status", "aria-live": "polite", style: { "width": "600px", "whiteSpace": "normal", "cursor": "default", "translate": v.sideShift.b + "px 0" } },
                h("div", { className: "cafe-text" }, v.sideText),
                h("span", { className: "speech-tail", style: { "translate": v.sideShift.t + "px 0" } })
              )
            )
          ] : null,
          v.qGuideOn ? [
            h("div", { className: "qglow", style: css(`left: ${v.qFeetX}px; top: ${v.qFeetY}px;`), "aria-hidden": "true" }),
            h("div", { className: "dojo-bang qbang", style: css(`left: ${v.bangX}px; top: ${v.bangY}px;`), "aria-hidden": "true" }, "!")
          ] : null,
          v.qArrowOn ? [
            h("div", { className: "qarrow", style: css(`left: ${v.qArrowX}px; top: ${v.qArrowY}px; opacity: ${v.qArrowA};`), "aria-hidden": "true" }, h("div", { className: "qarrow-i", style: css(`transform: rotate(${v.qArrowDeg}deg);`) }))
          ] : null,
          v.qHintOn ? [
            h("div", { className: `qhint ${v.qHintCls}`, role: "status", "aria-live": "polite" },
              h("button", { className: "qh-main", onClick: v.qHintGo, "aria-label": v.qHintLabel },
                h("span", { className: "qh-icon", "aria-hidden": "true" }, "!"),
                h("span", { className: "qh-text" },
                  h("span", { className: "qh-line" }, v.qHintText),
                  h("span", { className: "qh-sub" }, v.qHintSub)
                )
              ),
              h("button", { className: "qh-x", "aria-label": "Dismiss hint", onClick: v.qHintClose }, "X")
            )
          ] : null,
          v.dojoChoiceOpen ? [
            h("div", { className: "cafe-dialog dojo-choice", role: "dialog", "aria-label": v.choiceLabel },
              h("div", { className: "cafe-opts" },
                h("button", { className: `cafe-opt ${v.yesClass}`, onClick: v.chooseYes },
                  h("span", { className: "cafe-arrow" }, "▶"),
                  "YES"
                ),
                h("button", { className: `cafe-opt ${v.noClass}`, onClick: v.chooseNo },
                  h("span", { className: "cafe-arrow" }, "▶"),
                  "NO"
                )
              )
            )
          ] : null,
          v.dialogOpen ? [
            h("div", { className: "cafe-dialog", role: "dialog", "aria-label": v.dialogLabel },
              h("div", { className: "cafe-text", "aria-live": "polite" }, v.dialogText),
              v.typedDone ? [
                h("div", { className: "cafe-opts" },
                  h("button", { className: `cafe-opt ${v.yesClass}`, onClick: v.chooseYes },
                    h("span", { className: "cafe-arrow" }, "▶"),
                    "YES"
                  ),
                  h("button", { className: `cafe-opt ${v.noClass}`, onClick: v.chooseNo },
                    h("span", { className: "cafe-arrow" }, "▶"),
                    "NO"
                  )
                )
              ] : null
            )
          ] : null,
          v.giftOpen ? [
            h("div", { className: "cafe-dialog gift-dialog", role: "dialog", "aria-label": "Gift", onClick: v.skipGiftTyping },
              h("svg", { className: "gift-icon", viewBox: "0 0 12 12", shapeRendering: "crispEdges", "aria-hidden": "true" },
                h("rect", { x: "2", y: "0", width: "3", height: "2", fill: "#ffd25a" }),
                h("rect", { x: "7", y: "0", width: "3", height: "2", fill: "#ffd25a" }),
                h("rect", { x: "4", y: "1", width: "4", height: "2", fill: "#e8b23a" }),
                h("rect", { x: "0", y: "3", width: "12", height: "3", fill: "#e04848" }),
                h("rect", { x: "0", y: "3", width: "12", height: "1", fill: "#f07070" }),
                h("rect", { x: "1", y: "6", width: "10", height: "6", fill: "#c83838" }),
                h("rect", { x: "5", y: "3", width: "2", height: "9", fill: "#ffd25a" }),
                h("rect", { x: "0", y: "5", width: "12", height: "1", fill: "#8a2424" })
              ),
              h("div", { className: "gift-body" },
                h("div", { className: "cafe-text", "aria-live": "polite" }, v.dialogText),
                v.typedDone ? [
                  h("div", { className: "cafe-opts" },
                    h("button", { className: "cafe-opt sel", onClick: v.continueGift },
                      h("span", { className: "cafe-arrow" }, "▶"),
                      "OPEN IT"
                    )
                  )
                ] : null
              )
            )
          ] : null,
          v.speechOpen ? [
            h("div", { className: "speech-catch", onClick: v.skipSpeech }),
            h("div", { className: "speech-anchor", style: css(`left: ${v.speechX}px; top: ${v.speechY}px;`) },
              h("div", { className: "cafe-dialog speech-bubble", role: "dialog", "aria-label": "Speech", onClick: v.skipSpeech, style: css(`width: ${v.speechW}px; white-space: ${v.speechWrap}; translate: ${v.speechShift.b}px 0;`) },
                h("div", { className: "cafe-text", "aria-live": "polite" }, v.dialogText),
                h("span", { className: "speech-tail", style: css(`translate: ${v.speechShift.t}px 0;`) })
              )
            )
          ] : null,
          v.spiralOn ? [
            h("div", { className: `spiral ${v.spiralClass}` },
              (v.tiles || []).map(function (t, i) {
                return keyed(h("div", { className: "spiral-tile", style: css(`left: ${t.left}px; top: ${t.top}px; --din: ${t.din}ms; --dout: ${t.dout}ms;`) }), t && t.key != null ? t.key : i);
              })
            )
          ] : null,
          v.ticketSceneOpen ? [
            h("div", { className: "cb-scene", role: "dialog", "aria-label": "Contact me: destinations" },
              h("div", { className: "ht-dim" }),
              h("div", { className: "cb-head" }, "DESTINATIONS"),
              (v.tickets || []).map(function (t, i) {
                return keyed(h("div", { className: `tkt ${t.cls}`, style: css(`left: ${t.x}px; top: ${t.y}px;`), role: "button", "aria-label": t.title, onClick: t.pick },
                  h("div", { className: "tkt-in" },
                    h("img", { className: "tkt-img ht-px", src: t.img, alt: "" }),
                    h("div", { className: "tkt-title" }, t.title),
                    h("div", { className: "tkt-sub" }, t.sub),
                    t.stamp ? [
                      h("div", { className: "tkt-stamp" }, "DEPARTING")
                    ] : null,
                    t.boardBtn ? [
                      h("div", { className: "tkt-btns" }, h("button", { className: "tkt-btn go", onClick: t.board }, "BOARD NOW"))
                    ] : null,
                    t.mailBtns ? [
                      h("div", { className: "tkt-btns" },
                        h("button", { className: "tkt-btn", onClick: t.copy }, t.copyLabel),
                        h("button", { className: "tkt-btn go", onClick: t.board }, "OPEN MAIL APP")
                      )
                    ] : null
                  )
                ), t && t.key != null ? t.key : i);
              }),
              v.tkBackOn ? [
                h("div", { className: "cb-back" }, h("button", { className: "tk-btn", onClick: v.tkBack }, "◀ BACK"))
              ] : null,
              v.trainOn ? [
                h("img", { className: "cb-train ht-px", src: "./assets/689cd1f8d53967891414e195aaa09270.png", alt: "" })
              ] : null,
              h("button", { className: "pixel-x ht-x", "aria-label": "Close", onClick: v.menuBack }, "X")
            )
          ] : null,
          v.giftSceneOpen ? [
            h("div", { className: `ht-scene ${v.scrShakeCls}`, role: "dialog", "aria-label": "Shrihaan's hot takes" },
              h("div", { className: "ht-dim" }),
              v.giftBoxOn ? [
                h("div", { className: `gift-box ${v.giftBoxCls}`, role: "button", "aria-label": "Open the gift", onClick: v.openGiftBox }, h("img", { className: "ht-px", src: v.giftSrc, alt: "Red pixel gift box" }))
              ] : null,
              v.giftIdle ? [
                h("div", { className: "gift-spark", style: { "left": "626px", "top": "270px", "animationDelay": "0s" } }),
                h("div", { className: "gift-spark", style: { "left": "1290px", "top": "236px", "animationDelay": "0.45s" } }),
                h("div", { className: "gift-spark", style: { "left": "1316px", "top": "600px", "animationDelay": "0.9s" } }),
                h("div", { className: "gift-spark", style: { "left": "612px", "top": "640px", "animationDelay": "0.25s" } }),
                h("div", { className: "gift-spark", style: { "left": "960px", "top": "150px", "animationDelay": "0.7s" } }),
                h("div", { className: "gift-tap" }, "TAP TO OPEN")
              ] : null,
              v.flyOn ? [
                (v.flyCards || []).map(function (f, i) {
                  return keyed(h("img", { className: "ht-fly ht-px", src: "./assets/414c771471456e41d49f654665784b04.png", alt: "", style: css(`animation-delay: ${f.delay}ms; --dx: ${f.dx}px; --r: ${f.r}deg; --sx: ${f.sx}px; --sy: ${f.sy}px;`) }), f && f.key != null ? f.key : i);
                })
              ] : null,
              v.cardsOn ? [
                h("div", { className: "ht-stack" },
                  (v.stackCards || []).map(function (b, i) {
                    return keyed(h("img", { className: "ht-px", src: "./assets/414c771471456e41d49f654665784b04.png", alt: "", style: css(`position: absolute; left: ${b.off}px; top: ${b.off}px; width: 483px; height: 723px;`) }), b && b.key != null ? b.key : i);
                  })
                ),
                (v.cardItems || []).map(function (c, i) {
                  return keyed(h("div", { className: `tk-card ${c.cls}` },
                    h("div", { className: `tk-scale${c.thud ? " dshake" : ""}` },
                      h("div", { className: `tk-flip ${c.flipCls}`, style: css(`transform: rotateY(${c.deg}deg);`) },
                        h("div", { className: "tk-face tk-back" },
                          h("img", { className: "ht-px", src: "./assets/414c771471456e41d49f654665784b04.png", alt: "Card back" })
                        ),
                        h("div", { className: `tk-face tk-front ${c.frontCls}` },
                          h("img", { className: "ht-px", src: c.frame, alt: "" }),
                          h("div", { className: `tk-panel ${c.panelCls}` },
                            c.meta ? [
                              h("div", { className: "tk-tag" }, c.category),
                              h("div", { className: "tk-num" }, c.num),
                              h("div", { className: "tk-chillies" },
                                h("img", { className: "ht-px", src: c.ch1, alt: "" }),
                                h("img", { className: "ht-px", src: c.ch2, alt: "" }),
                                h("img", { className: "ht-px", src: c.ch3, alt: "" }),
                                h("img", { className: "ht-px", src: c.ch4, alt: "" }),
                                h("img", { className: "ht-px", src: c.ch5, alt: "" })
                              ),
                              h("div", { className: "tk-divider" }),
                              h("div", { className: `tk-rarity ${c.rarityCls}` }, c.rarity)
                            ] : null,
                            c.score ? [
                              h("div", { className: "tk-score" },
                                h("div", { className: "tk-score-top" }, "YOU DISAGREED WITH"),
                                h("div", { className: "tk-score-num" }, `${c.score.x} / ${c.score.y}`),
                                h("div", { className: "tk-score-line" }, c.score.line)
                              )
                            ] : [
                              h("div", { className: "tk-quote" }, "“"),
                              h("div", { className: "tk-text", style: css(`font-size: ${c.fs}px;`) }, c.text)
                            ]
                          ),
                          h("div", { className: "tk-face-img" }, h("img", { className: "ht-px", src: c.face, alt: "" })),
                          c.dis ? [
                            h("div", { className: `tk-dis-stamp${c.thud ? " thud" : ""}` }, "DISAGREE")
                          ] : null
                        )
                      )
                    )
                  ), c && c.key != null ? c.key : i);
                }),
                v.rareOn ? [
                  h("div", { className: "tk-rare" }, "RARE!")
                ] : null,
                v.embersOn ? [
                  h("div", { className: "tk-ember", style: { "left": "760px", "top": "800px", "--ex": "-30px", "animationDelay": "0s" } }),
                  h("div", { className: "tk-ember", style: { "left": "840px", "top": "812px", "--ex": "20px", "animationDelay": "0.4s" } }),
                  h("div", { className: "tk-ember", style: { "left": "920px", "top": "806px", "--ex": "-10px", "animationDelay": "0.9s" } }),
                  h("div", { className: "tk-ember", style: { "left": "1000px", "top": "812px", "--ex": "26px", "animationDelay": "0.2s" } }),
                  h("div", { className: "tk-ember", style: { "left": "1080px", "top": "804px", "--ex": "-24px", "animationDelay": "0.65s" } }),
                  h("div", { className: "tk-ember", style: { "left": "1150px", "top": "810px", "--ex": "14px", "animationDelay": "1.15s" } }),
                  h("div", { className: "tk-ember", style: { "left": "700px", "top": "460px", "--ex": "-40px", "animationDelay": "0.5s" } }),
                  h("div", { className: "tk-ember", style: { "left": "1210px", "top": "440px", "--ex": "36px", "animationDelay": "1s" } })
                ] : null,
                h("div", { className: "tk-nav" },
                  h("button", { className: "tk-btn", onClick: v.cardBack, disabled: v.backDisabled }, "◀ BACK"),
                  v.disOn ? [
                    h("button", { className: `tk-btn tk-dis${v.disSet ? " on" : ""}`, onClick: v.toggleDisagree, "aria-pressed": v.disSet ? "true" : "false" },
                      h("svg", { className: "tk-x-ic", viewBox: "0 0 7 7", shapeRendering: "crispEdges", "aria-hidden": "true" },
                        h("path", { d: "M0 0h2v1H0zM1 1h2v1H1zM2 2h3v1H2zM3 3h1v1H3zM2 4h3v1H2zM1 5h2v1H1zM0 6h2v1H0zM5 0h2v1H5zM4 1h2v1H4zM4 5h2v1H4zM5 6h2v1H5z" })
                      ),
                      v.disSet ? "DISAGREED" : "DISAGREE")
                  ] : null,
                  v.notFinal ? [
                    h("button", { className: "tk-btn", onClick: v.cardNext }, "NEXT ▶")
                  ] : null,
                  v.isFinal ? [
                    h("button", { className: "tk-btn hot", onClick: v.goContact2 }, "GO TO CONTACT ME"),
                    h("button", { className: "tk-btn", onClick: v.anotherPack }, "OPEN ANOTHER PACK")
                  ] : null
                ),
                v.notFinal ? [
                  h("div", { className: "tk-count" }, v.cardCount)
                ] : null
              ] : null,
              v.flashOn ? [
                h("div", { className: "ht-flash" })
              ] : null,
              h("div", { className: "tk-collected" },
                "COLLECTED: ",
                v.collectedCount,
                " / ",
                v.collectedTotal
              ),
              v.shufBanner ? [
                h("div", { className: "ht-shuffle", role: "status" }, "You've seen them all! Shuffling the deck...")
              ] : null,
              h("button", { className: "pixel-x ht-x", "aria-label": "Close", onClick: v.menuBack }, "X")
            )
          ] : null,
          v.aboutCardOpen ? [
            h("div", { className: "ab-root", role: "dialog", "aria-label": "About me" },
              h("div", { className: "ab-scroll", tabIndex: "0" },
                h("div", { className: "ab-stage" },
                  h("canvas", { className: "ab-fx", width: "1920", height: "1080", role: "img", "aria-label": "Photo of Shrihaan, smiling, in glasses and a black t-shirt" }),
                  h("div", { className: "ab-title" }, abLine("ABOUT ME")),
                  h("div", { className: "ab-col ab-left" },
                    h("p", { className: "ab-p", "data-i": "0" }, abLine("I'm based in ", o("Bangalore"), " and studied ", o("BBA Honours"), " in Marketing at ", y("Christ University."))),
                    h("p", { className: "ab-p", "data-i": "2" }, abLine("I got into ", o("ads"), " the way most kids get into anything: to ", o("avoid homework"), ". And my mom's serial never stood a chance against the ad break. I mean, have you seen the ", y("ZooZoos?"))),
                    h("p", { className: "ab-p", "data-i": "4" }, abLine("I'm an aspiring ", o("vibe marketer, part-time detective."), " I like work that needs both halves of the brain: the ", o("research"), " that tells you what's going on, and the ", o("creative"), " bit that figures out what to do about it.")),
                    h("p", { className: "ab-p", "data-i": "6" }, abLine("I'll ask ", o("\"but why?\""), " one more time than is socially comfortable."))
                  ),
                  h("div", { className: "ab-col ab-right" },
                    h("p", { className: "ab-p", "data-i": "1" }, abLine("I have an impressive ", o("Hot Wheels"), " collection, and yes, I still check the toy aisle. Purely for research.")),
                    h("p", { className: "ab-p", "data-i": "3" }, abLine("I love ", o("badminton"), ", I'm slightly obsessed with tech, and I run mostly on ", o("fizzy drinks"), " (", y("Coke"), " on good days, ", y("Monster"), " on deadline days).")),
                    h("p", { className: "ab-p", "data-i": "5" }, abLine("Still undefeated at ", o("guess the flag trivia."))),
                    h("p", { className: "ab-p", "data-i": "7" }, abLine(y("Powered by:"), BR, "curiosity, dumb humour, and a slightly unhealthy number of browser tabs."))
                  ),
                  h("div", { className: "ab-out" },
                    h("p", { className: "ab-p ab-outro", "data-i": "8" }, abLine("THAT'S ME. NOW GO SEE WHAT I'VE BUILT.")),
                    h("div", { className: "ab-btns" },
                      h("button", { className: "ab-btn go", onClick: v.aboutToExperience }, "EXPERIENCE"),
                      h("button", { className: "ab-btn yl", onClick: v.aboutToProjects }, "PROJECTS")
                    )
                  ),
                  h("div", { className: "ab-cue" },
                    v.abCueText,
                    h("span", { className: "ab-blink" }, v.abCueArrow)
                  )
                )
              ),
              h("button", { className: "about-back", onClick: v.menuBack }, "BACK")
            )
          ] : null,
          v.dojoGameOpen ? [
            h("div", { className: "dj-root", role: "dialog", "aria-label": "Dojo: select your opponent" })
          ] : null,
          // the Experience menu (menuCardOpen) is drawn over the whole window by js/experience-menu.js
          v.blankCardOpen ? [
            h("div", { className: "proj-blank", role: "dialog", "aria-label": v.cardTitle }, h("button", { className: "subpage-back", onClick: v.menuBack }, "◀ BACK"))
          ] : null
        ] : null,
        h("header", { className: "subpage-bar" },
          h("button", { className: "subpage-back", onClick: v.backToVillage }, "◀ BACK TO VILLAGE"),
          h("div", { className: "subpage-title" }, v.pageTitle)
        ),
        h("div", { className: "subpage-body" })
      )
    ] : null,
    v.cafeBusy ? [
      h("div", { className: "cafe-block" })
    ] : null,
    v.joyOn ? [
      h("div", { className: "joy", "aria-hidden": "true" }, h("div", { className: "joy-knob", style: css(`transform: translate(${v.joyX}px, ${v.joyY}px);`) }))
    ] : null,
    h("div", { className: `fade-black ${v.fadeClass}`, style: { "top": "4px" } }),
    v.ldOn ? [
      h("div", { className: `ld ${v.ldOutCls}`, role: "status", "aria-live": "polite", "aria-label": "Loading" },
        h("div", { className: "ld-title" },
          "LOADING",
          h("span", { className: "ld-dot" }, "."),
          h("span", { className: "ld-dot d2" }, "."),
          h("span", { className: "ld-dot d3" }, ".")
        ),
        h("div", { className: "ld-bob" },
          h("div", { className: `ld-frame ${v.ldPopCls}` }, h("img", { className: "ld-face", src: v.ldFace, alt: "" }))
        ),
        v.ldDone ? [
          h("div", { className: "ld-spark", style: { "left": "806px", "top": "236px", "--sx": "-40px", "--sy": "-36px" } }),
          h("div", { className: "ld-spark", style: { "left": "1104px", "top": "228px", "--sx": "44px", "--sy": "-30px" } }),
          h("div", { className: "ld-spark", style: { "left": "1114px", "top": "480px", "--sx": "46px", "--sy": "28px" } }),
          h("div", { className: "ld-spark", style: { "left": "800px", "top": "492px", "--sx": "-42px", "--sy": "30px" } }),
          h("div", { className: "ld-spark", style: { "left": "955px", "top": "200px", "--sx": "0px", "--sy": "-48px" } })
        ] : null,
        h("div", { className: "ld-bubble-wrap" }, h("div", { className: "ld-bubble" }, v.ldText)),
        h("div", { className: `ld-bar ${v.ldFlashCls}` }, h("div", { className: "ld-fill", style: css(`width: ${v.ldFillW}px;`) })),
        h("div", { className: "ld-pct" }, v.ldPctText),
        h("div", { className: "ld-dog" }, h("div", { className: "spr-host", "data-spr": "ld" }))
      )
    ] : null,
    v.noticeModalOpen ? [
      h("div", { className: "modal-backdrop", onClick: v.noticeBackdrop },
        h("div", { className: `notice-panel ${v.noticeCls}`, role: "dialog", "aria-label": "The fine print" },
          h("button", { className: "modal-close", "aria-label": "Close", onClick: v.closeModal }, "×"),
          h("h2", { className: "fp-title" }, "THE FINE PRINT"),
          h("div", { className: "fp-scroll", tabIndex: "0" },
            h("p", { className: "fp-p fp-lead" }, "This is a personal page."),
            h("p", { className: "fp-p" },
              "It's a portfolio I built for fun, to show who I am and what I've worked on. It isn't a business and I don't make any money from it."
            ),
            h("h3", { className: "fp-h" }, "Brands and names"),
            h("p", { className: "fp-p" },
              "Some brands, products, characters, places or pop-culture references appear here because I genuinely like them. They belong to their respective owners. Mentioning them doesn't mean I'm affiliated with, sponsored by or endorsed by any of them."
            ),
            h("h3", { className: "fp-h" }, "Art and design"),
            h("p", { className: "fp-p" },
              "The art on this site was made with the help of AI tools and is inspired by the retro games I grew up loving. Any resemblance to existing designs is out of admiration, not to copy or profit from them."
            ),
            h("h3", { className: "fp-h" }, "Your data"),
            h("p", { className: "fp-p" },
              "I don't collect, store or sell any personal information. The only thing saved is your dojo game progress, and that stays in your own browser."
            ),
            h("h3", { className: "fp-h" }, "Something wrong?"),
            h("p", { className: "fp-p" },
              "If you own something on this page and would like it changed or removed, just reach out through the Contact Me station and I'll sort it quickly."
            ),
            h("p", { className: "fp-p fp-end" }, "Thanks for visiting. Now go explore the village."),
            h("p", { className: "fp-date" }, "Last updated: November 2026")
          )
        )
      )
    ] : null
  )
  );
}
