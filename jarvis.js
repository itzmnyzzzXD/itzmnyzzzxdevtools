/* Jarvis // Devverse — Intent Interface, Reality Engine, Live Visual, Dev Workspace, Agent Command.
   Static (GitHub Pages friendly). AI via keyless Pollinations endpoints; state in localStorage. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var KEY = "devverse.jarvis.v1";
  var TEXT_API = "https://text.pollinations.ai/openai";
  var IMG_API = "https://image.pollinations.ai/prompt/";
  function uid() { return Math.random().toString(36).slice(2, 9); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function now() { return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }); }

  var defaults = {
    chat: [{ r: "j", t: "Online. I'm Jarvis — tell me what you want to make or get done and I'll plan it, route it to the right tool or agent, and show the results live." }],
    assets: [],
    files: { "index.html": "<!doctype html>\n<html>\n<body style=\"font-family:system-ui;display:grid;place-items:center;height:100vh;margin:0;background:#07162e;color:#eef5ff\">\n  <h1>Hello from Devverse</h1>\n</body>\n</html>\n", "notes.md": "# Notes\n- Ask Jarvis to build a page and it lands here.\n" },
    current: "index.html",
    tasks: [{ id: uid(), t: "Wire Jarvis into dashboard", s: "done", a: "Architect" }, { id: uid(), t: "Polish Live Visual zoom", s: "review", a: "Designer" }, { id: uid(), t: "Write API tests", s: "todo", a: "" }],
    projects: [{ id: uid(), n: "Devverse", d: "AI development workspace", p: 64 }, { id: uid(), n: "Coding Academy", d: "Lessons & quizzes", p: 82 }],
    intensity: 3, concurrency: 3,
    agents: [
      { id: "a1", n: "Architect", e: "🧭", role: "Plans structure & breaks work down" },
      { id: "a2", n: "Coder", e: "⌨️", role: "Writes and edits code" },
      { id: "a3", n: "Designer", e: "🎨", role: "Visuals, layouts, image briefs" },
      { id: "a4", n: "Tester", e: "🧪", role: "Runs checks & finds bugs" },
      { id: "a5", n: "Researcher", e: "🔎", role: "Looks things up & summarizes" },
      { id: "a6", n: "Reviewer", e: "✅", role: "Reviews output before hand-off" }
    ]
  };
  var S;
  try { S = Object.assign({}, defaults, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { S = Object.assign({}, defaults); }
  S.agents.forEach(function (a) { a.status = a.status === "working" ? "queued" : (a.status || "idle"); a.progress = a.progress || 0; a.log = a.log || []; });
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} stats(); }

  /* ---------- tabs ---------- */
  function showTab(name) {
    if (!document.getElementById("view-" + name)) name = "jarvis";
    $$(".tab[data-tab]").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.tab === name)); });
    $$(".view").forEach(function (v) { v.classList.toggle("on", v.id === "view-" + name); });
    if (location.hash !== "#" + name) history.replaceState(null, "", "#" + name);
  }
  $$(".tab[data-tab]").forEach(function (b) { b.addEventListener("click", function () { showTab(b.dataset.tab); }); });
  window.addEventListener("hashchange", function () { showTab(location.hash.slice(1)); });

  /* ---------- AI helpers ---------- */
  function llm(messages, opts) {
    opts = opts || {};
    return fetch(TEXT_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model: "openai", messages: messages, temperature: opts.temp == null ? 0.7 : opts.temp }) })
      .then(function (r) { if (!r.ok) throw new Error("AI service " + r.status); return r.json(); })
      .then(function (j) { return (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content || "").trim(); });
  }
  var STYLES = {
    cinematic: "cinematic photograph, natural lighting, shallow depth of field, 35mm, highly detailed, realistic textures",
    illustration: "clean modern digital illustration, bold shapes, coherent composition, crisp linework, harmonious palette",
    "3d": "high quality 3D render, soft global illumination, physically based materials, studio composition",
    anime: "polished anime key visual, detailed background, expressive lighting, clean cel shading",
    ui: "professional product / UI shot, sharp, minimal background, soft shadows",
    none: ""
  };
  function enhancePrompt(idea, style) {
    var sys = "You are an expert art director. Rewrite the user's idea into ONE vivid, concrete image prompt (max 70 words): name the main subject first, then setting, composition/camera, lighting, color palette and mood. Keep every element the user asked for. No text, letters or watermarks unless asked. Output only the prompt.";
    return llm([{ role: "system", content: sys }, { role: "user", content: idea }], { temp: 0.6 })
      .then(function (p) { return (p || idea).replace(/^["']|["']$/g, ""); })
      .catch(function () { return idea; })
      .then(function (p) { var st = STYLES[style] || ""; return st ? p + ", " + st : p; });
  }
  function imageUrl(prompt, size) {
    var wh = (size || "1024x1024").split("x");
    return IMG_API + encodeURIComponent(prompt.slice(0, 900)) + "?width=" + wh[0] + "&height=" + wh[1] + "&model=flux&nologo=true&referrer=devverse&seed=" + Math.floor(Math.random() * 1e9) + (S.imgKey ? "&token=" + encodeURIComponent(S.imgKey) : "");
  }

  /* ---------- Intent Interface ---------- */
  function classify(t) {
    var s = t.toLowerCase();
    if (/\b(draw|image|picture|photo|illustrat\w*|paint|render|logo|icon|wallpaper|poster|art|sketch)\b/.test(s)) return "image";
    if (/\b(build|make|create|design|code)\b.*\b(page|site|website|landing|app|component|html|ui|form|game)\b/.test(s)) return "build";
    if (/\b(task|todo|to-do|remind|ticket|bug)\b/.test(s)) return "task";
    if (/\b(agents?|deploy|team|swarm)\b/.test(s)) return "agents";
    if (/\bproject\b/.test(s) && /\b(new|add|create|start)\b/.test(s)) return "project";
    return "chat";
  }
  var planEl = $("#plan");
  function plan(steps) {
    planEl.innerHTML = steps.map(function (s, i) { return '<div class="step" data-i="' + i + '"><span class="dot"></span><div><strong>' + esc(s[0]) + '</strong><div class="muted" style="font-size:12px">' + esc(s[1]) + "</div></div></div>"; }).join("");
    return function (i, state) { var d = planEl.querySelector('[data-i="' + i + '"] .dot'); if (d) d.className = "dot " + state; };
  }
  function busy(on) { $("#orb").classList.toggle("busy", on); }
  var chatEl = $("#chat");
  function renderChat() {
    chatEl.innerHTML = S.chat.slice(-60).map(function (m) {
      return '<div class="msg ' + m.r + '">' + esc(m.t) + (m.img ? '<img src="' + esc(m.img) + '" alt="' + esc(m.t) + '" loading="lazy">' : "") + "</div>";
    }).join("");
    chatEl.scrollTop = chatEl.scrollHeight;
  }
  function say(r, t, extra) { var m = Object.assign({ r: r, t: t }, extra || {}); S.chat.push(m); if (S.chat.length > 100) S.chat.shift(); renderChat(); save(); return m; }

  var SUGG = ["Draw a cozy cyberpunk ramen shop at night", "Build a landing page for a coffee roastery", "Add a task to fix the login bug", "Deploy agents on: refactor the API client", "Create a logo for Devverse"];
  $("#suggest").innerHTML = SUGG.map(function (s) { return '<button class="chip" type="button">' + esc(s) + "</button>"; }).join("");
  $$("#suggest .chip").forEach(function (c) { c.addEventListener("click", function () { $("#prompt").value = c.textContent; $("#prompt").focus(); }); });

  $("#composer").addEventListener("submit", function (e) {
    e.preventDefault();
    var t = $("#prompt").value.trim(); if (!t) return;
    $("#prompt").value = ""; say("u", t); handle(t);
  });

  function handle(t) {
    var kind = classify(t); busy(true);
    var done = function () { busy(false); };
    if (kind === "image") return doImage(t).then(done, done);
    if (kind === "build") return doBuild(t).then(done, done);
    if (kind === "task") {
      var mark = plan([["Understand", "Recognized a task request"], ["Create task", "Added to To Do"], ["Assign", "Available to the agent team"]]);
      var title = t.replace(/^(please\s+)?(add|create|make)\s+(a\s+)?(new\s+)?(task|todo|ticket)\s*(to|for|:)?\s*/i, "") || t;
      title = title.charAt(0).toUpperCase() + title.slice(1);
      S.tasks.push({ id: uid(), t: title, s: "todo", a: "" }); renderTasks();
      [0, 1, 2].forEach(function (i) { mark(i, "ok"); });
      say("j", "Added \"" + title + "\" to your To Do column in the Dev Workspace."); return done();
    }
    if (kind === "agents") {
      var m = t.replace(/^.*?(\bon\b|:)\s*/i, "") || t;
      var mk = plan([["Understand", "Mission for the team"], ["Split work", "Architect breaks it into steps"], ["Dispatch", "Agents start within your concurrency limit"]]);
      deploy(m); [0, 1, 2].forEach(function (i) { mk(i, "ok"); });
      say("j", "Deployed the team on \"" + m + "\". Watch them in Agent Command."); return done();
    }
    if (kind === "project") {
      var n = t.replace(/^.*project\s*(called|named)?\s*/i, "") || "New project";
      S.projects.push({ id: uid(), n: n, d: "Created by Jarvis", p: 0 }); renderProjects();
      plan([["Create project", n]])(0, "ok"); say("j", "Project \"" + n + "\" created in the Dev Workspace."); return done();
    }
    var mc = plan([["Think", "Answering directly"]]); mc(0, "run");
    var history = S.chat.slice(-10).map(function (x) { return { role: x.r === "u" ? "user" : "assistant", content: x.t }; });
    llm([{ role: "system", content: "You are Jarvis, the central assistant of Devverse, a developer workspace. Be concise, warm and practical. You can draw images, build web pages, manage tasks/projects and coordinate agents — suggest these when useful." }].concat(history))
      .then(function (a) { mc(0, "ok"); say("j", a || "…"); }, function () { mc(0, "err"); say("j", "I couldn't reach the AI service just now. Try again in a moment."); }).then(done);
  }

  function loadImage(asset) {
    return new Promise(function (res) {
      var img = new Image();
      img.onload = function () { asset.status = "ok"; save(); renderGallery(); res(true); };
      img.onerror = function () { asset.status = "error"; save(); renderGallery(); res(false); };
      img.src = asset.src;
    });
  }
  function doImage(idea) {
    var style = $("#imgStyle").value, size = $("#imgSize").value;
    var mark = plan([["Understand", "Image request"], ["Art brief", "Rewriting your idea into a detailed prompt"], ["Draw", "Rendering with the image model"], ["Show", "Adding to Live Visual"]]);
    mark(0, "ok"); mark(1, "run");
    var asset = { id: uid(), type: "image", title: idea, status: "loading", at: Date.now() };
    S.assets.unshift(asset); renderGallery();
    return enhancePrompt(idea, style).then(function (p) {
      mark(1, "ok"); mark(2, "run");
      asset.prompt = p; asset.src = imageUrl(p, size); save(); renderGallery();
      return loadImage(asset).then(function (ok) {
        if (ok) { mark(2, "ok"); mark(3, "ok"); say("j", "Here's \"" + idea + "\".", { img: asset.src }); }
        else { mark(2, "err"); say("j", "The image model didn't respond. Tap Retry on the card in Live Visual."); }
      });
    });
  }

  function doBuild(t) {
    var mark = plan([["Understand", "Build request"], ["Write code", "Generating a complete page"], ["Save file", "Into the Code pane"], ["Preview", "Live in Live Visual"]]);
    mark(0, "ok"); mark(1, "run");
    var asset = { id: uid(), type: "preview", title: t, status: "loading", at: Date.now() };
    S.assets.unshift(asset); renderGallery();
    return llm([{ role: "system", content: "You are a senior front-end engineer. Return ONE complete, self-contained, beautiful, responsive HTML document (inline CSS and JS, no external assets except Google Fonts). Use real-sounding copy. Output only the HTML, no markdown fences." }, { role: "user", content: t }], { temp: 0.5 })
      .then(function (html) {
        html = html.replace(/^```(?:html)?\s*/i, "").replace(/```\s*$/, "");
        if (!/<html|<body|<div/i.test(html)) throw new Error("no html");
        mark(1, "ok");
        var name = (t.toLowerCase().match(/[a-z0-9]+/g) || ["page"]).slice(-3).join("-").slice(0, 30) + ".html";
        S.files[name] = html; S.current = name; renderFiles(); mark(2, "ok");
        asset.html = html; asset.file = name; asset.status = "ok"; mark(3, "ok"); save(); renderGallery();
        say("j", "Built " + name + ". Preview is in Live Visual and the code is open in the Dev Workspace.");
      })
      .catch(function () { asset.status = "error"; mark(1, "err"); save(); renderGallery(); say("j", "I couldn't generate that page right now. Try again in a moment."); });
  }

  /* ---------- Live Visual ---------- */
  var filter = "all", selected = [];
  $$("#vfilter .chip").forEach(function (c) { c.addEventListener("click", function () { filter = c.dataset.f; $$("#vfilter .chip").forEach(function (x) { x.style.color = x === c ? "var(--text)" : ""; x.style.borderColor = x === c ? "var(--accent)" : ""; }); renderGallery(); }); });
  function addResult(title, text) { S.assets.unshift({ id: uid(), type: "result", title: title, text: text, status: "ok", at: Date.now() }); save(); renderGallery(); }
  function renderGallery() {
    var list = S.assets.filter(function (a) { return filter === "all" || a.type === filter; });
    $("#emptyG").hidden = list.length > 0;
    $("#gallery").innerHTML = list.map(function (a) {
      var media;
      if (a.status === "loading" && !a.src) media = '<div class="loading">JARVIS IS ' + (a.type === "image" ? "WRITING THE ART BRIEF" : "WRITING CODE") + "…</div>";
      else if (a.type === "image") media = a.status === "error" ? '<div class="loading" style="animation:none">FAILED</div>' : '<img src="' + esc(a.src) + '" alt="' + esc(a.title) + '">' + (a.status === "loading" ? '<div class="loading">RENDERING…</div>' : "");
      else if (a.type === "preview") media = a.status === "ok" ? '<iframe sandbox="allow-scripts" srcdoc="' + esc(a.html) + '" title="' + esc(a.title) + '"></iframe>' : '<div class="loading" style="animation:none">FAILED</div>';
      else media = "<pre>" + esc(a.text) + "</pre>";
      var sel = selected.indexOf(a.id) > -1;
      return '<div class="asset' + (sel ? " sel" : "") + '" data-id="' + a.id + '"><div class="media" data-act="zoom">' + media + '</div><div class="meta"><p title="' + esc(a.prompt || a.title) + '">' + esc(a.type.toUpperCase()) + " · " + esc(a.title) + '</p><span class="row" style="flex-wrap:nowrap">' +
        (a.status === "error" && a.type === "image" ? '<button class="btn sm" data-act="retry">Retry</button>' : "") +
        '<button class="btn sm" data-act="sel">' + (sel ? "✓" : "Select") + '</button><button class="btn sm" data-act="del" aria-label="Remove">✕</button></span></div></div>';
    }).join("");
    stats();
  }
  $("#gallery").addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]"), card = e.target.closest(".asset"); if (!el || !card) return;
    var a = S.assets.find(function (x) { return x.id === card.dataset.id; }); if (!a) return;
    var act = el.dataset.act;
    if (act === "del") { S.assets = S.assets.filter(function (x) { return x !== a; }); save(); renderGallery(); }
    if (act === "sel") { var i = selected.indexOf(a.id); if (i > -1) selected.splice(i, 1); else { selected.push(a.id); if (selected.length > 2) selected.shift(); } renderGallery(); }
    if (act === "retry") { a.status = "loading"; a.src = imageUrl(a.prompt || a.title, $("#imgSize").value); renderGallery(); loadImage(a); }
    if (act === "zoom") {
      if (a.type === "image" && a.status === "ok") openLB(a.src);
      else if (a.type === "preview" && a.html) { var w = window.open("", "_blank"); if (w) { w.document.write(a.html); w.document.close(); } }
    }
  });
  $("#cmpBtn").addEventListener("click", function () {
    var box = $("#compare"); var items = selected.map(function (id) { return S.assets.find(function (a) { return a.id === id; }); }).filter(Boolean);
    box.hidden = false;
    if (items.length < 2) { box.innerHTML = '<p class="muted">Select two items to compare.</p>'; return; }
    box.innerHTML = items.map(function (a) { return '<div class="card" style="padding:10px">' + (a.type === "image" ? '<img src="' + esc(a.src) + '" alt="">' : a.type === "preview" ? '<iframe sandbox="allow-scripts" style="width:100%;height:360px;border:0;border-radius:10px;background:#fff" srcdoc="' + esc(a.html) + '"></iframe>' : "<pre>" + esc(a.text) + "</pre>") + '<p class="muted" style="font-size:12px;margin:8px 0 0">' + esc(a.prompt || a.title) + "</p></div>"; }).join("");
  });
  $("#clrAssets").addEventListener("click", function () { if (confirm("Remove all visual items?")) { S.assets = []; selected = []; $("#compare").hidden = true; save(); renderGallery(); } });
  var zoom = 1;
  function openLB(src) { zoom = 1; var im = $("#lbImg"); im.src = src; im.style.transform = "scale(1)"; im.style.maxWidth = "92vw"; im.style.maxHeight = "88vh"; $("#lbDl").href = src; $("#lightbox").classList.add("on"); }
  $$("#lightbox [data-z]").forEach(function (b) { b.addEventListener("click", function () { zoom = Math.max(.5, Math.min(4, zoom + Number(b.dataset.z) * .25)); $("#lbImg").style.transform = "scale(" + zoom + ")"; }); });
  $("#lbClose").addEventListener("click", function () { $("#lightbox").classList.remove("on"); });
  $("#lightbox").addEventListener("click", function (e) { if (e.target.id === "lightbox") $("#lightbox").classList.remove("on"); });

  /* ---------- Dev Workspace ---------- */
  $$("#laneNav .chip").forEach(function (c) { c.addEventListener("click", function () { var l = $$("#lanes .lane")[c.dataset.lane]; $("#lanes").scrollTo({ left: l.offsetLeft - $("#lanes").offsetLeft, behavior: "smooth" }); }); });
  function renderFiles() {
    $("#files").innerHTML = Object.keys(S.files).map(function (f) { return '<button class="chip" data-f="' + esc(f) + '" style="' + (f === S.current ? "color:var(--text);border-color:var(--accent)" : "") + '">' + esc(f) + "</button>"; }).join("");
    $("#code").value = S.files[S.current] || ""; stats();
  }
  $("#files").addEventListener("click", function (e) { var c = e.target.closest("[data-f]"); if (c) { S.current = c.dataset.f; save(); renderFiles(); } });
  $("#code").addEventListener("input", function () { S.files[S.current] = $("#code").value; save(); });
  $("#code").addEventListener("keydown", function (e) { if (e.key === "Tab") { e.preventDefault(); var t = e.target, s = t.selectionStart; t.setRangeText("  ", s, t.selectionEnd, "end"); S.files[S.current] = t.value; save(); } });
  $("#newFile").addEventListener("click", function () { var n = prompt("File name", "new.html"); if (n && S.files[n] == null) { S.files[n] = ""; S.current = n; save(); renderFiles(); } });
  $("#runFile").addEventListener("click", function () {
    var src = S.files[S.current] || "";
    if (/\.html?$/.test(S.current)) { S.assets.unshift({ id: uid(), type: "preview", title: S.current, html: src, status: "ok", at: Date.now() }); save(); renderGallery(); }
    else addResult(S.current, src);
    showTab("visual");
  });

  var termEl = $("#term");
  function out(t, cls) { termEl.insertAdjacentHTML("beforeend", '<div class="' + (cls || "") + '">' + esc(t) + "</div>"); termEl.scrollTop = termEl.scrollHeight; }
  out("Devverse terminal — type help", "p");
  var CMDS = {
    help: function () { return "help · ls · cat <file> · touch <file> · rm <file> · tasks · agents · run <js> · preview · jarvis <intent> · date · clear"; },
    ls: function () { return Object.keys(S.files).join("   "); },
    cat: function (a) { return S.files[a] != null ? S.files[a] : "cat: " + a + ": no such file"; },
    touch: function (a) { if (!a) return "usage: touch <file>"; if (S.files[a] == null) S.files[a] = ""; save(); renderFiles(); return ""; },
    rm: function (a) { if (S.files[a] == null) return "rm: " + a + ": no such file"; delete S.files[a]; if (S.current === a) S.current = Object.keys(S.files)[0] || ""; save(); renderFiles(); return "removed " + a; },
    tasks: function () { return S.tasks.map(function (t) { return "[" + t.s + "] " + t.t + (t.a ? " · " + t.a : ""); }).join("\n") || "no tasks"; },
    agents: function () { return S.agents.map(function (a) { return a.n + " · " + a.status + " · " + Math.round(a.progress) + "%"; }).join("\n"); },
    date: function () { return new Date().toString(); },
    clear: function () { termEl.innerHTML = ""; return ""; },
    preview: function () { $("#runFile").click(); return "opened preview"; },
    run: function (a) {
      if (!a) return "usage: run <js>";
      var logs = [], body = /;|\n|\breturn\b/.test(a) ? a : "return (" + a + ")";
      var r = new Function("console", '"use strict";' + body)({ log: function () { logs.push([].slice.call(arguments).join(" ")); } });
      var res = logs.concat(r === undefined ? [] : [typeof r === "string" ? r : JSON.stringify(r)]).join("\n");
      addResult("run: " + a.slice(0, 40), res || "(no output)"); return res;
    },
    jarvis: function (a) { if (!a) return "usage: jarvis <intent>"; say("u", a); handle(a); return "sent to Jarvis →"; }
  };
  $("#termForm").addEventListener("submit", function (e) {
    e.preventDefault(); var line = $("#termIn").value.trim(); $("#termIn").value = ""; if (!line) return;
    out("$ " + line, "p");
    var sp = line.indexOf(" "), cmd = sp < 0 ? line : line.slice(0, sp), arg = sp < 0 ? "" : line.slice(sp + 1);
    try { var f = CMDS[cmd]; var r = f ? f(arg) : cmd + ": command not found (try help)"; if (r) out(r, f ? "" : "e"); } catch (err) { out(String(err), "e"); }
  });

  var COLS = [["todo", "TO DO"], ["doing", "IN PROGRESS"], ["review", "REVIEW"], ["done", "DONE"]];
  function renderTasks() {
    $("#kanban").innerHTML = COLS.map(function (c) {
      var items = S.tasks.filter(function (t) { return t.s === c[0]; });
      return '<div class="col" data-col="' + c[0] + '"><h4>' + c[1] + " · " + items.length + "</h4>" +
        items.map(function (t) { return '<div class="task" draggable="true" data-id="' + t.id + '">' + esc(t.t) + "<small>" + (t.a ? "◉ " + esc(t.a) : "unassigned") + ' · <a href="#" data-mv="1">move →</a></small></div>'; }).join("") + "</div>";
    }).join(""); stats();
  }
  var drag;
  $("#kanban").addEventListener("dragstart", function (e) { drag = e.target.dataset && e.target.dataset.id; });
  $("#kanban").addEventListener("dragover", function (e) { e.preventDefault(); });
  $("#kanban").addEventListener("drop", function (e) { var col = e.target.closest(".col"); var t = S.tasks.find(function (x) { return x.id === drag; }); if (col && t) { t.s = col.dataset.col; save(); renderTasks(); } });
  $("#kanban").addEventListener("click", function (e) { if (!e.target.dataset.mv) return; e.preventDefault(); var t = S.tasks.find(function (x) { return x.id === e.target.closest(".task").dataset.id; }); var i = COLS.findIndex(function (c) { return c[0] === t.s; }); t.s = COLS[(i + 1) % 4][0]; save(); renderTasks(); });
  $("#addTask").addEventListener("click", function () { var n = prompt("Task"); if (n) { S.tasks.push({ id: uid(), t: n, s: "todo", a: "" }); save(); renderTasks(); } });
  function renderProjects() {
    $("#projects").innerHTML = S.projects.map(function (p) { return '<div class="proj"><div style="flex:1;min-width:0"><strong>' + esc(p.n) + '</strong><div class="muted" style="font-size:12px">' + esc(p.d) + '</div><div class="bar" style="margin-top:7px"><i style="width:' + p.p + '%"></i></div></div><span style="font:700 12px var(--mono);margin-left:12px">' + p.p + "%</span></div>"; }).join(""); stats();
  }
  $("#addProj").addEventListener("click", function () { var n = prompt("Project name"); if (n) { S.projects.push({ id: uid(), n: n, d: "New project", p: 0 }); save(); renderProjects(); } });

  /* ---------- Agent Command ---------- */
  var STEPS = ["Reading context", "Planning approach", "Drafting changes", "Running checks", "Refining output", "Writing summary"];
  var INT_LABEL = ["", "LOW", "LIGHT", "BALANCED", "HIGH", "MAX"];
  $("#intensity").value = S.intensity; $("#concurrency").value = S.concurrency;
  function ctlLabels() { $("#intVal").textContent = INT_LABEL[S.intensity]; $("#conVal").textContent = S.concurrency; }
  $("#intensity").addEventListener("input", function (e) { S.intensity = +e.target.value; ctlLabels(); save(); });
  $("#concurrency").addEventListener("input", function (e) { S.concurrency = +e.target.value; ctlLabels(); schedule(); save(); renderAgents(); });
  function alog(a, t) { a.log.push(now() + "  " + t); if (a.log.length > 40) a.log.shift(); }
  function deploy(mission) {
    var tid = uid(); S.tasks.push({ id: tid, t: mission, s: "doing", a: "Team" });
    S.agents.forEach(function (a) { a.mission = mission; a.taskId = tid; a.progress = 0; a.status = "queued"; a.step = 0; alog(a, "Queued for: " + mission); });
    schedule(); save(); renderTasks(); renderAgents();
  }
  function schedule() {
    var working = S.agents.filter(function (a) { return a.status === "working"; }).length;
    S.agents.forEach(function (a) { if (a.status === "working" && working > S.concurrency) { a.status = "queued"; working--; alog(a, "Moved back to queue"); } });
    S.agents.forEach(function (a) { if (a.status === "queued" && working < S.concurrency) { a.status = "working"; working++; alog(a, "Started"); } });
  }
  function tick() {
    var changed = false;
    S.agents.forEach(function (a) {
      if (a.status !== "working") return;
      changed = true;
      a.progress = Math.min(100, a.progress + S.intensity * 1.6 * (0.6 + Math.random() * 0.8));
      var st = Math.min(STEPS.length - 1, Math.floor(a.progress / (100 / STEPS.length)));
      if (st !== a.step) { a.step = st; alog(a, STEPS[st]); }
      if (a.progress >= 100) { a.status = "done"; alog(a, "Finished ✓"); }
    });
    if (!changed) return;
    schedule();
    var team = S.agents.filter(function (a) { return a.mission; });
    if (team.length && team.every(function (a) { return a.status === "done"; })) {
      var t = S.tasks.find(function (x) { return x.id === team[0].taskId; });
      if (t && t.s === "doing") { t.s = "review"; renderTasks(); addResult("Agent report: " + t.t, team.map(function (a) { return a.n + ": " + a.log.slice(-3).join(" | "); }).join("\n")); say("j", "The team finished \"" + t.t + "\" — moved to Review. The report is in Live Visual."); }
    }
    save(); renderAgents();
  }
  function renderAgents() {
    $("#agents").innerHTML = S.agents.map(function (a) {
      var active = a.status === "working" || a.status === "queued";
      return '<div class="card agent ' + a.status + '" data-id="' + a.id + '"><div class="head"><div class="avatar">' + a.e + '</div><div><strong>' + esc(a.n) + '</strong><div class="muted" style="font-size:12px">' + esc(a.role) + '</div></div><span class="badge ' + (a.status === "queued" ? "idle" : a.status) + '">' + a.status.toUpperCase() + '</span></div>' +
        '<div class="muted" style="font-size:12px;margin-bottom:6px">' + (a.mission ? esc(a.mission) + " · " + STEPS[a.step || 0] + " · " + Math.round(a.progress) + "%" : "No mission") + '</div><div class="bar"><i style="width:' + a.progress + '%"></i></div>' +
        '<div class="log">' + a.log.slice(-8).map(esc).join("<br>") + '</div><div class="row" style="margin-top:9px"><button class="btn sm" data-a="toggle">' + (active ? "Pause" : "Resume") + '</button><button class="btn sm" data-a="msg">Message</button></div></div>';
    }).join(""); stats();
  }
  $("#agents").addEventListener("click", function (e) {
    var b = e.target.closest("[data-a]"); if (!b) return; var a = S.agents.find(function (x) { return x.id === b.closest(".agent").dataset.id; });
    if (b.dataset.a === "toggle") { if (a.status === "working" || a.status === "queued") { a.status = "paused"; alog(a, "Paused by you"); } else if (a.progress < 100 && a.mission) { a.status = "queued"; alog(a, "Resumed"); } schedule(); }
    if (b.dataset.a === "msg") { var m = prompt("Message to " + a.n); if (m) { alog(a, "You: " + m); llm([{ role: "system", content: "You are " + a.n + ", a Devverse AI agent (" + a.role + "). Current mission: " + (a.mission || "none") + ". Reply in one short sentence." }, { role: "user", content: m }]).then(function (r) { alog(a, a.n + ": " + r); save(); renderAgents(); }, function () { alog(a, a.n + ": (offline)"); renderAgents(); }); } }
    save(); renderAgents();
  });
  $("#missionForm").addEventListener("submit", function (e) { e.preventDefault(); var m = $("#mission").value.trim(); if (m) { $("#mission").value = ""; deploy(m); } });
  $("#pauseAll").addEventListener("click", function () { S.agents.forEach(function (a) { if (a.status === "working" || a.status === "queued") { a.status = "paused"; alog(a, "Paused"); } }); save(); renderAgents(); });
  $("#resumeAll").addEventListener("click", function () { S.agents.forEach(function (a) { if (a.status === "paused" && a.progress < 100) { a.status = "queued"; alog(a, "Resumed"); } }); schedule(); save(); renderAgents(); });
  setInterval(tick, 900);

  /* ---------- Reality Engine stats ---------- */
  function stats() {
    var set = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = v; };
    set("sAssets", S.assets.length); set("sAgents", S.agents.filter(function (a) { return a.status === "working"; }).length);
    set("sTasks", S.tasks.filter(function (t) { return t.s !== "done"; }).length); set("sFiles", Object.keys(S.files).length);
  }

  S.assets.forEach(function (a) { if (a.status === "loading") a.status = a.src || a.html ? "ok" : "error"; });
  $("#imgKey").value = S.imgKey || "";
  $("#imgKey").addEventListener("change", function (e) { S.imgKey = e.target.value.trim(); save(); });
  ctlLabels(); renderChat(); renderGallery(); renderFiles(); renderTasks(); renderProjects(); schedule(); renderAgents();
  showTab(location.hash.slice(1) || "jarvis");
})();
