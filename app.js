/* زتونة الفيزياء — app */
(function () {
  var LESSON = window.__LESSON__ || null;
  var PAGES = null;
  function homeHref() { return LESSON ? "index.html" : "#/"; }
  "use strict";

  var app = document.getElementById("app");
  var LS_DONE = "fztona.done.v1";
  var LS_THEME = "fztona.theme";
  var LS_REVIEW = "fztona.review";
  var LS_EXAM = "fztona.exam.v1";
  var LS_SELF = "fztona.self.v1";

  var state = { index: null, unit: null, done: {}, review: false, examTick: null };

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); }
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function readJSON(k, d) { try { return JSON.parse(read(k, "")) || d; } catch (e) { return d; } }

  function ico(name) {
    var p = {
      spark: '<path d="M12 3l1.9 5.2L19 10l-5.1 1.8L12 17l-1.9-5.2L5 10l5.1-1.8z"/>',
      book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v18H6.5A2.5 2.5 0 0 0 4 18.5z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H19"/>',
      bolt: '<path d="M13 2 4.5 13.5H11l-1 8.5L19.5 10H13z"/>',
      check: '<path d="M20 6L9 17l-5-5"/>',
      alert: '<path d="M12 3l9.5 17H2.5z"/><path d="M12 9v5M12 17.2v.1"/>',
      quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 1 1 3.4 2.5c-.6.2-.9.8-.9 1.5v.4"/><path d="M12 17v.1"/>',
      eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
      pen: '<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M13.5 5.5 18 10"/>',
      ruler: '<path d="M3 8.5 8.5 3 21 15.5 15.5 21z"/><path d="M7 9l1.6 1.6M10 6l1.6 1.6M13 12l1.6 1.6M10 15l1.6 1.6"/>'
    };
    return '<span class="block-ico"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (p[name] || "") + "</svg></span>";
  }


  /* formulas wrapped in [[...]] render as isolated LTR spans */
  function fmt(t) { return String(t).replace(/\[\[(.+?)\]\]/g, '<span class="f">$1</span>'); }
  var SUB_RE = /([A-Za-z\u0391-\u03C9\u03B5\u0394\u03A6\u03A9\u00B5\u0621-\u064A])_([A-Za-z0-9\u0621-\u064A]+)/g;
  function subHtml(t) { return String(t).replace(SUB_RE, "$1<sub>$2</sub>"); }
  function subSvg(svg) {
    return String(svg)
      .replace(/\[\[(.+?)\]\]/g, "$1")
      .replace(/>([^<>]*)</g, function (m, inner) {
        return ">" + inner.replace(SUB_RE, '$1<tspan baseline-shift="sub" font-size="70%">$2</tspan>') + "<";
      });
  }
  function prepData(o) {
    if (typeof o === "string") return subHtml(o);
    if (Array.isArray(o)) return o.map(prepData);
    if (o && typeof o === "object") {
      var out = {};
      for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) out[k] = (k === "svg") ? o[k] : prepData(o[k]);
      return out;
    }
    return o;
  }
  function deepFmt(o) {
    if (typeof o === "string") return subHtml(fmt(o));
    if (Array.isArray(o)) return o.map(deepFmt);
    if (o && typeof o === "object") {
      var out = {};
      for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) out[k] = (k === "svg") ? o[k] : deepFmt(o[k]);
      return out;
    }
    return o;
  }

  /* ---------- theme ---------- */
  function paintThemeIcon(t) {
    var b = document.getElementById("themeToggle");
    if (!b) return;
    b.innerHTML = t === "dark"
      ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/></svg>'
      : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.6 6.6 0 0 0 9.8 9.8Z"/></svg>';
  }
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    store(LS_THEME, t);
    paintThemeIcon(t);
  }
  function initTheme() {
    var t = read(LS_THEME, "") || (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    applyTheme(t);
    var b = document.getElementById("themeToggle");
    if (b) b.addEventListener("click", function () {
      applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
    });
  }

  /* ---------- review mode ---------- */
  function applyReview(on) {
    state.review = !!on;
    document.body.classList.toggle("review", state.review);
    var b = document.getElementById("reviewToggle");
    if (b) b.setAttribute("aria-pressed", state.review ? "true" : "false");
    store(LS_REVIEW, state.review ? "1" : "0");
  }
  function initReview() {
    applyReview(read(LS_REVIEW, "0") === "1");
    var b = document.getElementById("reviewToggle");
    if (b) b.addEventListener("click", function () { applyReview(!state.review); });
  }

  /* ---------- progress ---------- */
  function loadDone() { state.done = readJSON(LS_DONE, {}); }
  function saveDone() { store(LS_DONE, JSON.stringify(state.done)); }
  function updateProgress(unit) {
    var chip = document.getElementById("progressChip");
    var ring = document.getElementById("ringFg");
    var txt = document.getElementById("progressText");
    if (!chip) return;
    if (!unit) { chip.hidden = true; return; }
    var total = (unit.lessons || []).length || 1;
    var done = 0;
    (unit.lessons || []).forEach(function (l) { if (state.done[unit.id + ":" + l.id]) done++; });
    var pct = Math.round((done / total) * 100);
    /* hide the chip entirely at 0% — an empty ring reads as broken, not as zero */
    chip.hidden = pct === 0;
    if (ring) ring.style.strokeDashoffset = String(97.4 - (97.4 * pct) / 100);
    if (txt) txt.textContent = ar(pct) + "٪";
  }

  /* ---------- reveal ---------- */
  function revealAll(scope) {
    var items = $$(".reveal", scope || app);
    if (!("IntersectionObserver" in window)) { items.forEach(function (n) { n.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -40px 0px", threshold: 0 });
    items.forEach(function (n) { io.observe(n); });
    setTimeout(function () { items.forEach(function (n) { n.classList.add("in"); }); }, 1600);
  }

  /* ---------- home ---------- */
  function renderHome() {
    var idx = state.index;
    var totalLessons = 0;
    idx.units.forEach(function (u) { if (u.status === "ready") totalLessons += u.lessons || 0; });
    app.innerHTML = "";

    var hero = el("section", "hero reveal");
    hero.innerHTML =
      '<span class="kicker"><span class="dot"></span>فيزياء · ' + idx.grade + " · " + idx.year + "</span>" +
      '<h1>افهم الفكرة <em>قبل القانون</em></h1>' +
      '<p class="lead">كل فكرة بتبدأ برسمة تتحرك قدامك، والقانون بيطلع منها، وبعدها مثال محلول من أسئلة الامتحانات، وآخر حاجة سؤال يخلّيك تشرحها بكلامك.</p>' +
      '<div class="hero-meta">' +
        '<span class="chip">' + ico("bolt") + "<strong>" + ar(idx.units.length) + "</strong> وحدات</span>" +
        '<span class="chip">' + ico("check") + "<strong>" + ar(totalLessons) + "</strong> فصول جاهزة</span>" +
        '<span class="chip">' + ico("quiz") + "امتحان بأسئلة اختيارية لكل فصل</span>" +
      "</div>";
    app.appendChild(hero);

    var head = el("div", "section-head");
    head.innerHTML = "<h2>الوحدات</h2><span>ابدأ من الوحدة الأولى</span>";
    app.appendChild(head);

    var grid = el("div", "unit-grid");
    idx.units.forEach(function (u, i) {
      var ready = u.status === "ready";
      var card = el(ready ? "a" : "div", "unit-card reveal" + (ready ? "" : " is-soon"));
      card.style.transitionDelay = (i * 50) + "ms";
      if (ready) card.href = "#/unit/" + u.id;
      card.innerHTML =
        '<span class="num">' + u.label + "</span>" +
        "<h3>" + u.title + "</h3>" +
        "<p>" + u.summary + "</p>" +
        '<div class="meta">' +
          (ready
            ? '<span class="pill ready">جاهز</span><span>' + ar(u.lessons) + (u.total && u.total > u.lessons ? " من " + ar(u.total) : "") + ' فصول</span><span class="arrow">افتح الوحدة ←</span>'
            : '<span class="pill soon">قريبًا</span><span>لسه مش منشورة</span>') +
        "</div>";
      grid.appendChild(card);
    });
    app.appendChild(grid);

    var how = el("div", "block reveal howto");
    how.innerHTML = '<div class="block-head">' + ico("eye") + "<h3>إزاي تستخدمها؟</h3></div>" +
      '<ol class="klist">' +
      "<li>ابدأ بالرسمة. اضغط «شغّل» وشوف الخطوات واحدة واحدة، الرسمة نفسها هي الشرح.</li>" +
      "<li>بعدها اقرا القانون جه منين وليه، وبعدها المثال المحلول من أسئلة الامتحانات.</li>" +
      "<li>جاوب سؤال «اشرح بكلامك» قبل ما تشوف الإجابة النموذجية، ولو مش قادر ترجع للرسمة.</li>" +
      "<li>في الآخر اعمل امتحان الفصل (أسئلة اختيارية بمؤقت)، وراجع غلطاتك واحد واحد.</li>" +
      "</ol>";
    app.appendChild(how);

    revealAll();
    updateProgress(null);
    document.title = "زتونة الفيزياء — تالتة ثانوي";
  }

  /* ---------- figure player ---------- */
  function buildFigure(lesson, idea) {
    var f = idea.fig;
    if (!f) return null;
    var wrap = el("figure", "fig reveal");
    wrap.id = "fig-" + f.id;
    wrap.innerHTML =
      '<figcaption class="fig-head"><span class="fig-num">مخطط ' + ar(f.n || 1) + '</span>' +
      '<span class="fig-title">' + f.title + '</span></figcaption>' +
      '<div class="fig-canvas" data-fig="' + f.id + '">' + subSvg(f.svg) + "</div>" +
      '<div class="fig-steps">' +
        '<p class="fig-step-text" data-step-text>' + fmt(f.steps && f.steps[0] ? f.steps[0].t : (f.caption || "")) + "</p>" +
        '<div class="fig-ctrl">' +
          '<button type="button" class="fbtn" data-act="next">الخطوة اللي بعدها</button>' +
          '<span class="fig-count" data-step-count></span>' +
          '<button type="button" class="fbtn ghost" data-act="replay">أعد الرسمة</button>' +
        "</div>" +
      "</div>" +
      (f.caption ? '<p class="fig-cap">' + f.caption + "</p>" : "");
    var canvas = wrap.querySelector(".fig-canvas");
    var textEl = wrap.querySelector("[data-step-text]");
    var countEl = wrap.querySelector("[data-step-count]");
    var steps = (f.steps && f.steps.length) ? f.steps : [{ t: f.caption || "" }];
    var i = 0;

    function clearHl() { $$(".hl", canvas).forEach(function (n) { n.classList.remove("hl"); }); }
    function show(k, animate) {
      i = Math.max(0, Math.min(steps.length - 1, k));
      clearHl();
      var st = steps[i] || {};
      if (st.hl) { try { $$(st.hl, canvas).forEach(function (n) { n.classList.add("hl"); }); } catch (e) {} }
      textEl.innerHTML = fmt(st.t || "");
      textEl.classList.remove("pop"); void textEl.offsetWidth; if (animate) textEl.classList.add("pop");
      countEl.textContent = ar(i + 1) + " / " + ar(steps.length);
      wrap.querySelector('[data-act="next"]').disabled = i >= steps.length - 1;
    }
    function replay() {
      canvas.classList.remove("play");
      void canvas.offsetWidth;
      canvas.classList.add("play");
      show(0, true);
    }
    wrap.querySelector('[data-act="next"]').addEventListener("click", function () { show(i + 1, true); });
    wrap.querySelector('[data-act="replay"]').addEventListener("click", replay);

    var started = false;
    function auto() {
      if (started) return;
      started = true;
      canvas.classList.add("play");
      show(0, false);
      var k = 0;
      var timer = setInterval(function () {
        k++;
        if (k >= steps.length || !document.body.contains(wrap)) { clearInterval(timer); return; }
        show(k, true);
      }, 2600);
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { auto(); io.disconnect(); } });
      }, { threshold: .25 });
      io.observe(canvas);
    }
    setTimeout(auto, 1200);
    return wrap;
  }

  /* ---------- lesson ---------- */
  function buildIdea(lesson, idea, i) {
    var sec = el("section", "idea reveal");
    sec.id = "idea-" + idea.id;
    var head = el("div", "idea-head");
    head.innerHTML = '<span class="idea-num">' + ar(i + 1) + "</span><h3>" + idea.title + "</h3>";
    sec.appendChild(head);

    /* 1) الصورة الأول */
    var fig = buildFigure(lesson, idea);
    if (fig) sec.appendChild(fig);

    /* 2) القانون جه منين وليه */
    if (idea.why && idea.why.length) {
      var why = el("div", "why");
      why.innerHTML = '<div class="why-head">' + ico("book") + "<h4>القانون جه منين؟</h4></div>" +
        idea.why.map(function (b) { return "<h5>" + b.h + "</h5><p>" + b.p + "</p>"; }).join("");
      sec.appendChild(why);
    }

    /* 3) القانون بالرموز والوحدات */
    if (idea.law) {
      var lw = el("div", "law");
      var toks = String(idea.law.eq).split(" ").map(function (t, ti) {
        return '<span class="tok" style="--t:' + (ti * 70) + 'ms">' + t + "</span>";
      }).join(" ");
      lw.innerHTML = '<div class="law-head">' + ico("ruler") + "<h4>القانون</h4></div>" +
        '<div class="formula">' + toks + "</div>" +
        (idea.law.note ? '<p class="law-note">' + idea.law.note + "</p>" : "") +
        (idea.law.sym && idea.law.sym.length
          ? '<div class="table-wrap"><table class="sym"><thead><tr><th>الرمز</th><th>معناه</th><th>وحدته</th></tr></thead><tbody>' +
            idea.law.sym.map(function (s) {
              return '<tr><td class="ltr">' + s.s + "</td><td>" + s.d + '</td><td class="ltr">' + (s.u || "—") + "</td></tr>";
            }).join("") + "</tbody></table></div>"
          : "");
      sec.appendChild(lw);
    }

    /* 4) مثال محلول */
    if (idea.example) {
      var ex = el("div", "example");
      ex.innerHTML = '<div class="ex-head">' + ico("pen") + "<h4>مثال من أسئلة الامتحانات</h4></div>" +
        '<p class="ex-q">' + idea.example.q + "</p>" +
        '<ol class="ex-steps">' + (idea.example.steps || []).map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ol>" +
        '<p class="ex-ans"><span>الإجابة</span>' + idea.example.answer + "</p>";
      sec.appendChild(ex);
    }

    /* 5) اشرح بكلامك */
    if (idea.selfq) {
      var key = lesson.id + ":" + idea.id;
      var saved = readJSON(LS_SELF, {})[key] || "";
      var sq = el("div", "selfq");
      sq.innerHTML = '<div class="sq-head">' + ico("pen") + "<h4>اشرح الفكرة بكلامك</h4></div>" +
        '<p class="sq-q">' + idea.selfq.q + "</p>" +
        '<textarea class="sq-input" rows="3" placeholder="اكتب هنا بكلامك أنت…">' + saved.replace(/</g, "&lt;") + "</textarea>" +
        '<div class="sq-foot"><button type="button" class="fbtn" data-act="model">شوف الإجابة النموذجية</button>' +
        '<span class="sq-saved" hidden>اتحفظت ✓</span></div>' +
        '<div class="sq-model" hidden><p>' + idea.selfq.model + "</p></div>";
      sec.appendChild(sq);
      var ta = sq.querySelector("textarea");
      ta.addEventListener("input", function () {
        var all = readJSON(LS_SELF, {});
        all[key] = ta.value;
        store(LS_SELF, JSON.stringify(all));
        var s = sq.querySelector(".sq-saved");
        s.hidden = false;
        clearTimeout(ta._t);
        ta._t = setTimeout(function () { s.hidden = true; }, 1400);
      });
      sq.querySelector('[data-act="model"]').addEventListener("click", function () {
        var m = sq.querySelector(".sq-model");
        m.hidden = !m.hidden;
        this.textContent = m.hidden ? "شوف الإجابة النموذجية" : "اخفي الإجابة";
      });
    }
    return sec;
  }

  function shortTitle(t) { return t.length <= 30 ? t : t.slice(0, 30).replace(/\s\S*$/, "") + "…"; }

  function buildLesson(unit, l, i) {
    var key = unit.id + ":" + l.id;
    var sec = el("section", "lesson");
    sec.id = "lesson-" + l.id;
    sec.dataset.lesson = l.id;

    var head = el("div", "lesson-head reveal");
    head.innerHTML =
      '<div class="lesson-badge">' + ar(i + 1) + "</div>" +
      "<div>" +
        "<h2>" + l.title + "</h2>" +
        '<div class="range">' + l.num + " · " + l.range + "</div>" +
        (l.tagline ? '<p class="tagline">' + l.tagline + "</p>" : "") +
      "</div>";
    sec.appendChild(head);

    var z = el("div", "block ztona reveal");
    z.innerHTML =
      '<div class="block-head">' + ico("spark") + "<h3>الزتونة</h3><p class=\"hint\">" + ar(l.ztona.length) + " نقطة تُحفظ</p></div>" +
      '<ol class="zlist">' + l.ztona.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ol>";
    sec.appendChild(z);

    (l.ideas || []).forEach(function (idea, ii) { sec.appendChild(buildIdea(l, idea, ii)); });

    if (l.units && l.units.length) {
      var u = el("div", "block units-block reveal");
      u.innerHTML = '<div class="block-head">' + ico("ruler") + "<h3>وحدات القياس</h3></div>" +
        '<div class="table-wrap"><table><thead><tr><th>الكمية</th><th>الرمز</th><th>الوحدة</th></tr></thead><tbody>' +
        l.units.map(function (x) {
          return "<tr><td>" + x.q + '</td><td class="ltr">' + x.s + '</td><td class="ltr">' + x.u + "</td></tr>";
        }).join("") + "</tbody></table></div>";
      sec.appendChild(u);
    }

    if (l.mistakes && l.mistakes.length) {
      var ms = el("div", "block reveal");
      ms.innerHTML = '<div class="block-head">' + ico("alert") + "<h3>أخطاء شائعة</h3></div>" +
        '<div class="mistakes">' + l.mistakes.map(function (m) {
          return '<div class="mis"><div class="w"><span class="mark x">✕</span><span>' + m.wrong + "</span></div>" +
            '<div class="r"><span class="mark v">✓</span><span>' + m.right + "</span></div></div>";
        }).join("") + "</div>";
      sec.appendChild(ms);
    }

    if (l.keyPoints && l.keyPoints.length) {
      var kp = el("div", "block reveal");
      kp.innerHTML = '<div class="block-head">' + ico("check") + "<h3>أهم النقاط</h3></div>" +
        '<ul class="klist">' + l.keyPoints.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>";
      sec.appendChild(kp);
    }

    var foot = el("div", "lesson-foot");
    var btn = el("button", "done-btn");
    btn.type = "button";
    btn.dataset.lesson = l.id;
    btn.setAttribute("aria-pressed", state.done[key] ? "true" : "false");
    btn.innerHTML = '<span class="tick">' + (state.done[key] ? "✓" : "○") + "</span>" + (state.done[key] ? "خلصت الفصل" : "علّم إنك خلصت");
    foot.appendChild(btn);
    if (l.exam && l.exam.length) {
      var examLink = el("a", "done-btn exam-btn");
      examLink.href = LESSON ? "#exam" : "#/unit/" + unit.id + "/" + l.id + "/exam";
      var rec = loadExams()[key];
      examLink.innerHTML = rec && rec.submitted
        ? '<span class="tick">🎯</span> امتحانك: ' + ar(rec.score) + " من " + ar(rec.total)
        : '<span class="tick">✎</span> امتحن نفسك';
      foot.appendChild(examLink);
    } else {
      var soonTag = el("span", "done-btn soon-tag");
      soonTag.innerHTML = '<span class="tick">◷</span> امتحان الفصل ده قريبًا';
      foot.appendChild(soonTag);
    }
    var cnt = el("span", "count");
    cnt.textContent = ar(i + 1) + " من " + ar(unit.lessons.length);
    foot.appendChild(cnt);
    sec.appendChild(foot);
    return sec;
  }

  function renderUnit(id) {
    var meta = (state.index.units || []).filter(function (u) { return String(u.id) === String(id); })[0];
    if (!meta || meta.status !== "ready") { renderHome(); return; }
    app.innerHTML = '<div class="loading"><div class="spinner"></div>جاري تحميل الوحدة…</div>';
    fetch(meta.file, { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .then(function (unit) { unit = deepFmt(unit); state.unit = unit; paintUnit(unit); })
      .catch(function (e) {
        app.innerHTML = '<div class="empty">مش قادر أحمل محتوى الوحدة. جرّب تحديث الصفحة.<br><small>' + e.message + "</small></div>";
      });
  }

  function paintUnit(unit) {
    app.innerHTML = "";
    document.title = "زتونة · " + unit.title;
    var hero = el("section", "unit-hero reveal");
    hero.innerHTML =
      '<div class="breadcrumb"><a href="' + homeHref() + '">الوحدات</a><span>›</span><span>' + unit.label + "</span></div>" +
      '<p class="part">' + unit.part + "</p>" +
      "<h1>" + unit.title + "</h1>" +
      '<p class="tagline">' + unit.tagline + "</p>";
    app.appendChild(hero);

    var nav = el("nav", "lesson-nav");
    nav.setAttribute("aria-label", "فصول الوحدة");
    if (LESSON && PAGES) {
      PAGES.pages.filter(function (p) { return String(p.unit) === String(unit.id); }).forEach(function (p, i) {
        var a2 = el("a", "");
        a2.href = p.page;
        if (p.pid === LESSON) { a2.classList.add("active"); a2.setAttribute("aria-current", "page"); }
        a2.textContent = ar(i + 1) + ". " + shortTitle(p.title);
        nav.appendChild(a2);
      });
      app.appendChild(nav);
      var cur = nav.querySelector("a.active");
      if (cur) {
        try { cur.scrollIntoView({ inline: "center", block: "nearest" }); } catch (e) {}
        requestAnimationFrame(function () {
          try { cur.scrollIntoView({ inline: "center", block: "nearest" }); } catch (e) {}
        });
      }
      unit.lessons.forEach(function (l, i) { app.appendChild(buildLesson(unit, l, i)); });
      var tip0 = el("div", "block reveal");
      tip0.innerHTML = '<p class="tip">الزتونة معمولة من كتاب الوزارة، فصل فصل. لو حاجة مش مطابقة لكتابك، ارجع لصفحة الكتاب قبل ما تحفظها.</p>';
      app.appendChild(tip0);
      revealAll();
      updateProgress(unit);
      return;
    }
    unit.lessons.forEach(function (l, i) {
      var a = el("a", "");
      a.href = "#/unit/" + unit.id + "/" + l.id;
      a.dataset.lesson = l.id;
      if (state.done[unit.id + ":" + l.id]) a.classList.add("done");
      a.textContent = ar(i + 1) + ". " + shortTitle(l.title);
      nav.appendChild(a);
    });
    (unit.soon || []).forEach(function (s2) {
      var chip = el("span", "soon-chip");
      chip.textContent = s2.num + " · قريبًا";
      nav.appendChild(chip);
    });
    app.appendChild(nav);

    unit.lessons.forEach(function (l, i) { app.appendChild(buildLesson(unit, l, i)); });

    (unit.soon || []).forEach(function (s2, i) {
      var card = el("div", "block soon-block reveal");
      card.innerHTML = '<div class="block-head">' + ico("alert") + "<h3>" + s2.num + " · " + s2.title + "</h3>" +
        '<p class="hint">قريبًا</p></div>' +
        '<p class="tip">' + (s2.note || "") + " المحتوى ده لسه بيتكتب من كتاب الوزارة، وهينزل بنفس الشكل: مخططات متحركة، قانون منين وليه، مثال محلول، وامتحان بأسئلة اختيارية.</p>";
      app.appendChild(card);
    });

    var tip = el("div", "block reveal");
    tip.innerHTML = '<p class="tip">الزتونة معمولة من كتاب الوزارة، فصل فصل. لو حاجة مش مطابقة لكتابك، ارجع لصفحة الكتاب قبل ما تحفظها.</p>';
    app.appendChild(tip);

    revealAll();
    updateProgress(unit);
    wireDone(unit);
    wireLessonNav(unit);
    scrollToHashLesson();
  }

  function wireDone(unit) {
    $$(".done-btn").forEach(function (b) {
      if (b.tagName === "A") return;
      b.addEventListener("click", function () {
        var lid = b.dataset.lesson;
        var key = unit.id + ":" + lid;
        var on = !state.done[key];
        if (on) state.done[key] = true; else delete state.done[key];
        saveDone();
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.innerHTML = '<span class="tick">' + (on ? "✓" : "○") + "</span>" + (on ? "خلصت الفصل" : "علّم إنك خلصت");
        var link = app.querySelector('.lesson-nav a[data-lesson="' + lid + '"]');
        if (link) link.classList.toggle("done", on);
        updateProgress(unit);
      });
    });
  }

  function wireLessonNav(unit) {
    var links = $$(".lesson-nav a");
    if (!links.length || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.dataset.lesson;
        links.forEach(function (a) { a.classList.toggle("active", a.dataset.lesson === id); });
      });
    }, { rootMargin: "-120px 0px -60% 0px", threshold: 0 });
    $$(".lesson").forEach(function (s) { io.observe(s); });
  }

  function scrollToHashLesson() {
    var parts = location.hash.split("/");
    var lid = parts[3];
    if (!lid || lid === "exam") return;
    var t = document.getElementById("lesson-" + lid);
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (t) setTimeout(function () { t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); }, 160);
  }

  /* ================= الامتحان ================= */
  function loadExams() { return readJSON(LS_EXAM, {}); }
  function saveExams(o) { store(LS_EXAM, JSON.stringify(o)); }
  function stopTick() { if (state.examTick) { clearInterval(state.examTick); state.examTick = null; } }
  function mmss(ms) {
    if (ms < 0) ms = 0;
    var s = Math.round(ms / 1000), m = Math.floor(s / 60), r = s % 60;
    return ar(m) + ":" + (r < 10 ? "٠" : "") + ar(r);
  }
  function examMinutes(lesson) { return lesson.examMinutes || Math.max(15, Math.round((lesson.exam || []).length * 1.2)); }

  function gradeExam(rec, lesson, now) {
    var correct = 0;
    lesson.exam.forEach(function (item, i) { if (rec.answers[i] === item.a) correct++; });
    rec.score = correct;
    rec.total = lesson.exam.length;
    rec.submitted = true;
    rec.finishedAt = now;
    rec.timeUsed = Math.min(now, rec.endsAt) - rec.startedAt;
    return rec;
  }

  function renderExamRoute(unitId, lessonId) {
    var go = function (unit) {
      var lesson = (unit.lessons || []).filter(function (l) { return l.id === lessonId; })[0];
      if (!lesson || !lesson.exam || !lesson.exam.length) { location.hash = "#/unit/" + unit.id; return; }
      renderExam(unit, lesson);
    };
    if (state.unit && String(state.unit.id) === String(unitId)) { go(state.unit); return; }
    var meta = (state.index.units || []).filter(function (u) { return String(u.id) === String(unitId); })[0];
    if (!meta) { renderHome(); return; }
    app.innerHTML = '<div class="loading"><div class="spinner"></div>جاري التحميل…</div>';
    fetch(meta.file, { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (unit) {
      unit = deepFmt(unit); state.unit = unit; go(unit);
    });
  }

  function renderExam(unit, lesson) {
    stopTick();
    var key = unit.id + ":" + lesson.id;
    var all = loadExams();
    var rec = all[key];
    var now = Date.now();
    if (rec && !rec.submitted && now >= rec.endsAt) { rec = gradeExam(rec, lesson, rec.endsAt); all[key] = rec; saveExams(all); }

    app.innerHTML = "";
    document.title = "امتحان · " + lesson.title;
    var top = el("div", "exam-top");
    top.innerHTML =
      '<a class="back-link" href="' + (LESSON ? "index.html" : "#/unit/" + unit.id) + '">→ ارجع للفصل</a>' +
      '<div class="exam-title"><span class="exam-kicker">امتحان الفصل · ' + lesson.num + "</span>" +
      "<h1>" + lesson.title + "</h1>" +
      "<p>" + ar(lesson.exam.length) + " سؤال اختياري · " + ar(examMinutes(lesson)) + " دقيقة</p></div>";
    app.appendChild(top);

    if (!rec) return examIntro(unit, lesson, key);
    if (rec.submitted) return examResult(unit, lesson, rec, key);
    return examRun(unit, lesson, rec, key);
  }

  function examIntro(unit, lesson, key) {
    var card = el("div", "block exam-intro reveal");
    card.innerHTML = '<div class="block-head">' + ico("quiz") + "<h3>قبل ما تبدأ</h3></div>" +
      '<ul class="klist">' +
      "<li>" + ar(lesson.exam.length) + " سؤال اختياري، كل سؤال ٤ اختيارات وإجابة واحدة صح.</li>" +
      "<li>المؤقت " + ar(examMinutes(lesson)) + " دقيقة، والامتحان بيتسلّم لوحده لما الوقت يخلص.</li>" +
      "<li>تقدر تتنقل بين الأسئلة وتغيّر إجابتك لحد آخر لحظة.</li>" +
      "<li>بعد التسليم هتشوف غلطاتك واحد واحد، وليه كل اختيار غلط.</li>" +
      "</ul>" +
      '<div class="exam-actions"><button type="button" class="btn-primary" id="startExam">ابدأ الامتحان</button></div>';
    app.appendChild(card);
    revealAll();
    document.getElementById("startExam").addEventListener("click", function () {
      var all = loadExams(), now = Date.now();
      all[key] = { startedAt: now, endsAt: now + examMinutes(lesson) * 60000, answers: {}, submitted: false };
      saveExams(all);
      renderExam(state.unit, lesson);
    });
  }

  function examRun(unit, lesson, rec, key) {
    var bar = el("div", "timerbar");
    bar.innerHTML =
      '<div class="tb-clock"><span class="tb-lbl">الوقت المتبقي</span><strong id="examClock">' + mmss(rec.endsAt - Date.now()) + "</strong></div>" +
      '<div class="tb-progress"><div class="tb-bar" id="examBar"></div></div>' +
      '<div class="tb-count"><span id="answeredCount">٠</span> / ' + ar(lesson.exam.length) + "</div>";
    app.appendChild(bar);

    var nav = el("div", "qnav");
    nav.innerHTML = lesson.exam.map(function (_, i) {
      return '<button type="button" class="qdot" data-goto="' + i + '">' + ar(i + 1) + "</button>";
    }).join("");
    app.appendChild(nav);

    var list = el("div", "exam-list");
    lesson.exam.forEach(function (item, i) {
      var card = el("article", "qx");
      card.id = "qx-" + i;
      card.innerHTML = '<div class="qx-h"><span class="qx-n">' + ar(i + 1) + "</span><p>" + item.q + "</p></div>" +
        '<div class="opts">' + item.o.map(function (op, oi) {
          return '<button type="button" class="opt" data-q="' + i + '" data-o="' + oi + '">' +
            '<span class="opt-k">' + ["أ", "ب", "ج", "د"][oi] + "</span><span>" + op + "</span></button>";
        }).join("") + "</div>";
      list.appendChild(card);
    });
    app.appendChild(list);

    var foot = el("div", "exam-foot");
    foot.innerHTML = '<button type="button" class="btn-primary" id="submitExam">سلّم الامتحان</button>' +
      '<span class="exam-note" id="examNote">لسه فيه أسئلة مش متجاوبة</span>';
    app.appendChild(foot);

    function paint() {
      var answered = 0;
      lesson.exam.forEach(function (item, i) {
        var pick = rec.answers[i];
        var card = document.getElementById("qx-" + i);
        if (card) {
          $$(".opt", card).forEach(function (b) { b.classList.toggle("sel", String(rec.answers[i]) === b.dataset.o); });
          card.classList.toggle("answered", pick !== undefined);
        }
        var dot = app.querySelector('.qdot[data-goto="' + i + '"]');
        if (dot) dot.classList.toggle("done", pick !== undefined);
        if (pick !== undefined) answered++;
      });
      var c = document.getElementById("answeredCount");
      if (c) c.textContent = ar(answered);
      var b = document.getElementById("examBar");
      if (b) b.style.width = Math.round((answered / lesson.exam.length) * 100) + "%";
      var note = document.getElementById("examNote");
      if (note) {
        var left = lesson.exam.length - answered;
        note.textContent = left === 0 ? "جاوبت كل الأسئلة ✓" : "باقي " + ar(left) + " سؤال";
        note.classList.toggle("ok", left === 0);
      }
    }

    $$(".opt").forEach(function (b) {
      b.addEventListener("click", function () {
        rec.answers[b.dataset.q] = parseInt(b.dataset.o, 10);
        var all = loadExams(); all[key] = rec; saveExams(all);
        paint();
      });
    });
    $$(".qdot").forEach(function (d) {
      d.addEventListener("click", function () {
        var t = document.getElementById("qx-" + d.dataset.goto);
        if (t) t.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });

    function tick() {
      var left = rec.endsAt - Date.now();
      var clock = document.getElementById("examClock");
      if (clock) {
        clock.textContent = mmss(left);
        clock.parentElement.classList.toggle("warn", left <= 5 * 60000 && left > 60000);
        clock.parentElement.classList.toggle("danger", left <= 60000);
      }
      if (left <= 0) {
        stopTick();
        var all = loadExams(); all[key] = gradeExam(rec, lesson, rec.endsAt); saveExams(all);
        renderExam(state.unit, lesson);
      }
    }
    stopTick();
    state.examTick = setInterval(tick, 1000);
    tick(); paint();

    document.getElementById("submitExam").addEventListener("click", function () {
      var un = lesson.exam.filter(function (_, i) { return rec.answers[i] === undefined; }).length;
      if (un > 0 && !window.confirm("لسه فيه " + un + " سؤال مش متجاوب. تسلّم برضه؟")) return;
      stopTick();
      var all = loadExams(); all[key] = gradeExam(rec, lesson, Date.now()); saveExams(all);
      renderExam(state.unit, lesson);
    });
  }

  function examResult(unit, lesson, rec, key) {
    var pct = Math.round((rec.score / rec.total) * 100);
    var wrong = [];
    lesson.exam.forEach(function (item, i) { if (rec.answers[i] !== item.a) wrong.push(i); });
    var grade = pct >= 85 ? "ممتاز" : pct >= 70 ? "جيد جدًا" : pct >= 50 ? "محتاج مراجعة" : "ارجع للفصل تاني";
    var cls = pct >= 70 ? "good" : pct >= 50 ? "mid" : "low";

    var res = el("div", "result reveal");
    res.innerHTML =
      '<div class="res-ring ' + cls + '"><strong>' + ar(rec.score) + "</strong><span>من " + ar(rec.total) + "</span></div>" +
      '<div class="res-body"><p class="res-grade ' + cls + '">' + grade + "</p>" +
      '<div class="res-chips">' +
        '<span class="chip">النسبة <strong>' + ar(pct) + "٪</strong></span>" +
        '<span class="chip">الوقت <strong>' + mmss(rec.timeUsed) + "</strong></span>" +
        '<span class="chip">غلط <strong>' + ar(wrong.length) + "</strong></span></div>" +
      '<div class="exam-actions">' +
        (wrong.length ? '<a class="btn-primary" href="#review">شوف غلطاتك</a>' : "") +
        '<button type="button" class="btn-ghost" id="retryExam">أعد الامتحان</button>' +
        '<a class="btn-ghost" href="' + (LESSON ? "index.html" : "#/unit/" + unit.id) + '">ارجع للفصل</a></div></div>';
    app.appendChild(res);

    if (wrong.length) {
      var rv = el("section", "review");
      rv.id = "review";
      rv.innerHTML = '<h2 class="rev-title">غلطاتك بالتفصيل <span>(' + ar(wrong.length) + ")</span></h2>" +
        wrong.map(function (i) {
          var item = lesson.exam[i];
          var picked = rec.answers[i];
          var pickTxt = picked === undefined ? "مش جاوبت" : item.o[picked];
          var owhy = item.owhy && picked !== undefined ? item.owhy[picked] : "";
          return '<article class="rev">' +
            '<div class="rev-q"><span class="qx-n">سؤال ' + ar(i + 1) + "</span><p>" + item.q + "</p></div>" +
            '<div class="rev-line bad"><span class="mark x">✕</span><span><b>إجابتك:</b> ' + pickTxt + "</span></div>" +
            (owhy ? '<p class="rev-why-opt">' + owhy + "</p>" : "") +
            '<div class="rev-line good"><span class="mark v">✓</span><span><b>الصح:</b> ' + item.o[item.a] + "</span></div>" +
            '<p class="rev-why">' + item.why + "</p>" +
            '<a class="rev-link" href="' + (LESSON ? "#lesson-" + lesson.id : "#/unit/" + unit.id + "/" + lesson.id) + '">راجع الفصل</a>' +
            "</article>";
        }).join("");
      app.appendChild(rv);
    } else {
      var ok = el("div", "block reveal");
      ok.innerHTML = '<div class="block-head">' + ico("check") + "<h3>كل الإجابات صح</h3></div>" +
        '<p class="tip">مفيش غلطات. جرّب تعيد الامتحان بوقت أقل، أو افتح الفصل اللي بعده.</p>';
      app.appendChild(ok);
    }
    revealAll();
    var r = document.getElementById("retryExam");
    if (r) r.addEventListener("click", function () {
      var all = loadExams(); delete all[key]; saveExams(all);
      renderExam(state.unit, lesson);
    });
  }

  /* ---------- router ---------- */
  function route() {
    stopTick();
    var parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
    if (LESSON && parts[0] === "exam") { if (state.unit) renderExam(state.unit, state.unit.lessons[0]); return; }
    if (parts[0] === "unit" && parts[1] && parts[2] && parts[3] === "exam") renderExamRoute(parts[1], parts[2]);
    else if (parts[0] === "unit" && parts[1]) renderUnit(parts[1]);
    else renderHome();
  }

  function boot() {
    initTheme();
    initReview();
    loadDone();
    if (LESSON) {
      fetch("lesson-pages.json", { cache: "no-cache" })
        .then(function (r) { return r.json(); })
        .then(function (map) {
          PAGES = map;
          var pg = (map.pages || []).filter(function (p) { return p.pid === LESSON; })[0];
          if (!pg) throw new Error("lesson not found");
          return fetch(pg.file, { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (data) {
            state.index = { units: [] };
            state.unit = deepFmt(data);
            document.title = "زتونة · " + state.unit.lessons[0].title;
            window.addEventListener("hashchange", route);
            paintUnit(state.unit);
            if (location.hash) route();
          });
        })
        .catch(function (e) {
          app.innerHTML = '<div class="empty">مش قادر أحمل الدرس.<br><small>' + e.message + "</small></div>";
        });
      return;
    }
    var oldMap = { l1: "ch1-l1.html", l2: "ch2-l1.html" };
    var om = location.hash.match(/^#\/?(?:unit\/\d+\/)?(l\d)$/);
    if (om && oldMap[om[1]]) { location.replace(oldMap[om[1]]); return; }
    fetch("units.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
      .then(function (idx) {
        state.index = idx;
        window.addEventListener("hashchange", route);
        route();
      })
      .catch(function (e) {
        app.innerHTML = '<div class="empty">مش قادر أحمّل المحتوى.<br><small>' + e.message + "</small></div>";
      });
  }
  boot();
})();
