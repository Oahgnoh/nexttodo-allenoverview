// The mock host `nt` that scripts/docs-shots.mjs injects in front of the built panel: the same
// global the app provides — theme variables, `nt.data()`, `nt.storage`, a few stubs — plus a fixed
// sample week (2 overdue, 2 due today, 6 done today, 81 heatmap items, a 4-day streak) so every
// screenshot draws the same numbers. Query string: style, heat (0/1), ov (0/1), dark, lang, wide,
// mode, pal.
(function () {
  var q = new URLSearchParams(location.search);
  var wide = q.get("wide") === "1";
  var W = Number(q.get("w")) || (wide ? 702 : q.get("page") === "settings" ? 430 : 362);
  var dark = q.get("dark") === "1";
  // glass=1 stands in for NextTodo's glass theme (light and dark token sets from themes.css), so the
  // shots can show what the cards look like on its translucent white cards.
  var glass = q.get("glass") === "1";
  var pageBg = glass
    ? dark
      ? "linear-gradient(135deg,#16211c,#1c1a28 50%,#101a22)"
      : "linear-gradient(135deg,#e8f3ec,#f7e9ef 50%,#e6eef7)"
    : "var(--nt-surface)";
  var vars = glass
    ? dark
      ? "--nt-surface:transparent;--nt-group:rgba(30,36,40,.56);--nt-surface-high:rgba(40,44,50,.82);" +
        "--nt-text:#dee4df;--nt-text-variant:#bfc9c2;--nt-radius:24px;" +
        "--nt-card-backdrop:blur(20px) saturate(1.8);" +
        "--nt-card-edge:inset 0 1px 0 rgba(255,255,255,.18), inset 0 0 0 .5px rgba(255,255,255,.1);"
      : "--nt-surface:transparent;--nt-group:rgba(255,255,255,.56);--nt-surface-high:rgba(255,255,255,.82);" +
        "--nt-text:#171d1a;--nt-text-variant:#404944;--nt-radius:24px;" +
        "--nt-card-backdrop:blur(20px) saturate(1.8);" +
        "--nt-card-edge:inset 0 1px 0 rgba(255,255,255,.95), inset 0 0 0 .5px rgba(255,255,255,.7);"
    : "--nt-surface:" + (dark ? "#0f1512" : "#f5fbf6") + ";" +
      "--nt-group:" + (dark ? "#1b211e" : "#ffffff") + ";" +
      "--nt-surface-high:" + (dark ? "#2a302d" : "#e4eae5") + ";" +
      "--nt-text:" + (dark ? "#dee4df" : "#171d1a") + ";" +
      "--nt-text-variant:" + (dark ? "#bfc9c2" : "#404944") + ";" +
      "--nt-radius:14px;--nt-card-backdrop:none;--nt-card-edge:none;";

  var st = document.createElement("style");
  st.textContent = [
    ":root{",
    vars,
    "--nt-space:16px;",
    "--nt-primary:#1f8a5f;",
    '--nt-font:"Segoe UI","PingFang SC","Microsoft YaHei",system-ui,sans-serif;',
    "}",
    "html,body{margin:0;padding:0;width:" + W + "px;background:" + pageBg + ";}",
    // Settings rows: one white block per .group, hairline between rows — the app's settings look.
    "main .group{background:var(--nt-group);border-radius:var(--nt-radius,14px);overflow:hidden;}",
    "main .group > nt-row + nt-row{border-top:1px solid rgba(0,0,0,.07);}",
    "nt-segmented option.is-on{background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.12);}",
  ].join("");
  document.head.appendChild(st);

  function ymd(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function shift(n) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + n);
    return d;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var today = ymd(new Date());
  var tasks = [];
  var n = 0;
  function id() { n += 1; return "t" + n; }

  // Two overdue, two due today.
  tasks.push({ id: id(), folder_id: "f1", status: "ready", due: { date: ymd(shift(-7)) } });
  tasks.push({ id: id(), folder_id: "f1", status: "ready", due: { date: ymd(shift(-2)) } });
  tasks.push({ id: id(), folder_id: "f1", status: "ready", due: { date: today } });
  tasks.push({ id: id(), folder_id: "f1", status: "ready", due: { date: today } });
  // Six finished today.
  for (var i = 0; i < 6; i++) {
    var done = shift(0);
    done.setHours(10 + i, 15, 0, 0);
    tasks.push({ id: id(), folder_id: "f1", status: "done", done_at: done.getTime(), due: { date: today } });
  }
  // The repeating task the extra heatmap records belong to; never due, never ready.
  tasks.push({ id: "rep", folder_id: "f1", status: "dropped" });

  // 81 heatmap items: the 6 above, 2/1/1 for the three days before today (a 4-day streak), and 71
  // spread over the year before that — never on the day the streak would break or lengthen.
  var completions = [];
  var countsByOffset = { "-1": 2, "-2": 1, "-3": 1 };
  for (var off in countsByOffset) {
    for (var k = 0; k < countsByOffset[off]; k++) completions.push({ task_id: "rep", done: ymd(shift(Number(off))) });
  }
  var rng = mulberry32(20261217);
  var pool = [];
  for (var d = -364; d <= -5; d++) pool.push(d);
  for (var j = pool.length - 1; j > 0; j--) {
    var pick = Math.floor(rng() * (j + 1));
    var tmp = pool[j]; pool[j] = pool[pick]; pool[pick] = tmp;
  }
  for (var m = 0; m < 71; m++) completions.push({ task_id: "rep", done: ymd(shift(pool[m])) });

  var data = {
    user: { id: "me" },
    folders: [{ id: "f1", parent_id: null, owner_id: "me" }],
    tasks: tasks,
    completions: completions,
    dependencies: [],
    shares: [],
    people: [],
    attachments: [],
  };

  var store = {
    style: q.get("style") || "tiles",
    showOverview: q.get("ov") !== "0",
    showHeatmap: q.get("heat") !== "0",
    overviewSimple: q.get("simple") === "1",
    heatSimple: q.get("simple") === "1",
    heatMode: q.get("mode") || "rolling",
    heatPalette: q.get("pal") || "pine",
  };

  window.nt = {
    context: {
      plugin: "oahgnoh/nexttodo-allenoverview",
      place: "panel",
      id: "overview",
      user: "me",
      language: q.get("lang") === "en" ? "en" : "zh",
      theme: { base: dark ? "dark" : "light", controls: dark ? "dark" : "light", dark: dark },
      layout: wide ? "wide" : "narrow",
      can: {
        notify: false, notifyActions: false, notifyWindow: false,
        paste: false, share: false, vibrate: false, keepAwake: false,
      },
    },
    on: function () { return function () {}; },
    data: function () { return Promise.resolve(data); },
    apply: function () { return Promise.resolve(); },
    undo: function () { return Promise.resolve(null); },
    id: function () { return "00000000-0000-0000-0000-000000000001"; },
    storage: {
      get: function (k) { return Promise.resolve(store[k]); },
      set: function (k, v) { store[k] = v; return Promise.resolve(); },
      remove: function (k) { delete store[k]; return Promise.resolve(); },
      keys: function () { return Promise.resolve(Object.keys(store)); },
    },
    badges: { set: function () { return Promise.resolve(); }, list: function () { return Promise.resolve([]); } },
    marks: {
      set: function () { return Promise.resolve(); },
      list: function () { return Promise.resolve([]); },
      remove: function () { return Promise.resolve(); },
    },
    ui: {
      choose: function () { return Promise.resolve(undefined); },
      dialog: function () { return Promise.resolve(undefined); },
      notify: function () { return Promise.resolve(); },
      toast: function () { return Promise.resolve(); },
    },
  };

  // Report the drawn height in the title so the shooter can crop exactly.
  function measure() {
    var h = Math.ceil(document.documentElement.scrollHeight || 0);
    if (document.querySelector("#cards") && !document.querySelector("main")) {
      var el = document.querySelector("#cards");
      h = Math.ceil(el.getBoundingClientRect().height);
    }
    document.title = "H" + h;
  }
  window.addEventListener("load", function () {
    requestAnimationFrame(function () { requestAnimationFrame(measure); });
    setTimeout(measure, 250);
  });

  // The three host components the settings page builds its rows from. The panel never creates
  // them; defining them here keeps one mock for both pages. Looks follow the app's settings.
  function shadow(host, html) {
    var sr = host.attachShadow({ mode: "open" });
    sr.innerHTML = html;
    return sr;
  }
  if (!customElements.get("nt-row")) {
    customElements.define("nt-row", class extends HTMLElement {
      connectedCallback() {
        if (this.shadowRoot) return;
        shadow(this, [
          "<style>",
          ":host{display:block;font-family:var(--nt-font);color:var(--nt-text);}",
          ".row{display:flex;align-items:center;gap:12px;min-height:52px;padding:11px 16px;}",
          ".main{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;font-size:15px;line-height:1.35;}",
          "::slotted([slot=sub]){font-size:13px;line-height:1.5;color:var(--nt-text-variant);font-weight:400;}",
          ".end{flex:none;display:flex;align-items:center;gap:12px;}",
          "</style>",
          '<div class="row"><div class="main"><slot></slot><slot name="sub"></slot></div>',
          '<div class="end"><slot name="end"></slot></div></div>',
        ].join(""));
      }
    });
  }
  if (!customElements.get("nt-switch")) {
    customElements.define("nt-switch", class extends HTMLElement {
      static get observedAttributes() { return ["checked"]; }
      get checked() { return this.hasAttribute("checked"); }
      set checked(v) { this.toggleAttribute("checked", !!v); }
      connectedCallback() {
        if (this.shadowRoot) return;
        var sr = shadow(this, [
          "<style>",
          ":host{display:inline-block;cursor:pointer;}",
          ".track{width:51px;height:31px;border-radius:999px;background:#d7dcd8;position:relative;transition:background .15s;}",
          ":host([checked]) .track{background:var(--nt-primary, #1f8a5f);}",
          ".knob{position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:left .15s;}",
          ":host([checked]) .knob{left:22px;}",
          "</style>",
          '<div class="track"><div class="knob"></div></div>',
        ].join(""));
        sr.querySelector(".track").addEventListener("click", () => {
          this.checked = !this.checked;
          this.dispatchEvent(new Event("change"));
        });
      }
    });
  }
  if (!customElements.get("nt-segmented")) {
    customElements.define("nt-segmented", class extends HTMLElement {
      get value() {
        var on = this.querySelector("option.is-on") || this.querySelector("option");
        return on ? on.value : "";
      }
      set value(v) {
        for (const o of this.querySelectorAll("option")) o.classList.toggle("is-on", o.value === v);
      }
      connectedCallback() {
        if (this.dataset.ready) return;
        this.dataset.ready = "1";
        this.style.cssText = "display:inline-flex;align-items:center;gap:2px;padding:2px;border-radius:9px;background:#e7ebe8;font-family:var(--nt-font);font-size:14px;";
        for (const o of this.querySelectorAll("option")) {
          o.style.cssText = "padding:6px 13px;border-radius:7px;cursor:pointer;list-style:none;color:var(--nt-text);line-height:1.3;";
          o.addEventListener("click", () => {
            this.value = o.value;
            this.dispatchEvent(new Event("change"));
          });
        }
        this.value = this.value;
      }
    });
  }
})();
