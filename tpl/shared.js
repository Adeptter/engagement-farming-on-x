const $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s).replace(
      /[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
    );
const hash = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
function cover(o) {
  // o: {top, big, small, foot, pal:[bg,fg,ac], seed, year, badge}
  const h = hash(o.seed),
    p = h % 7,
    f = (h >> 3) % 3,
    big = o.year ? String(o.year) : o.big,
    L = big.length;
  const mw = Math.max(...big.split(/[\s-]+/).map((w) => w.length)),
    mono = f == 2;
  const fs = o.year
    ? 37
    : Math.min(
        L < 14 ? 19 : L < 26 ? 15 : L < 44 ? 12 : L < 70 ? 9.6 : 8,
        (o.up ? (mono ? 104 : 112) : mono ? 128 : 150) / mw,
      );
  return `<div class="cv p${p} f${f}${o.year ? " yr" : ""}" style="--bg:${o.pal[0]};--fg:${o.pal[1]};--ac:${o.pal[2]};--r:${(h >> 5) % 360}deg;--x:${10 + ((h >> 7) % 80)}%;--y:${10 + ((h >> 11) % 80)}%">
<span class="cv-top">${esc(o.top)}</span><span class="cv-big" style="font-size:${fs}cqw">${esc(big)}</span>
<span class="cv-bot">${o.year ? `<b>${esc(o.big)}</b>` : ""}<i>${esc(o.foot)}</i></span>${o.badge ? `<em class="cv-badge">${o.badge}</em>` : ""}</div>`;
}
const store = {
  get() {
    try {
      return localStorage.getItem(CFG.key);
    } catch (e) {
      return null;
    }
  },
  set() {
    try {
      localStorage.setItem(CFG.key, "1");
    } catch (e) {}
  },
};
const pid = (u) => {
  const m = String(u || "")
    .trim()
    .match(
      /^https?:\/\/(?:(?:mobile|www)\.)?(?:x|twitter)\.com\/([a-z0-9_]+)\/status\/(\d{1,20})\/?(?:[?#]\S*)?$/i,
    );
  return m && m[1].toLowerCase() === CFG.handle.toLowerCase() ? m[2] : null;
};

let unlocked = !CFG.post || store.get() === "1";
function gate(n) {
  const g = $("#gate");
  if (!g) return;
  const post = CFG.post || "https://x.com/" + CFG.handle;
  const head = (a, b) =>
    `<div class="g-head"><span>${a}</span><span>${b}</span></div><div class="g-bar"><i style="width:${n == 1 ? 50 : 100}%"></i></div>`;
  if (n == 1) {
    g.innerHTML =
      head("Step 01 / 02", "Launch post") +
      `<h3>Unlock the ${CFG.noun}.</h3><p>Open the launch post on X, tap Share → Copy link, then paste the post link below.</p>
<a class="g-open" href="${post}" target="_blank" rel="noopener"><span>Open launch post</span><span>↗</span></a>
<label for="pl">X post link</label><input id="pl" type="url" inputmode="url" placeholder="https://x.com/${CFG.handle}/status/…" autocomplete="off">
<button class="g-go" id="go"><span>Continue</span><span>→</span></button><div class="g-err" id="er" role="alert"></div>
<div class="g-fine">The link is checked in your browser. We take your word for the follow.</div>`;
    const go = () => {
      const id = pid($("#pl").value),
        want = pid(CFG.post);
      if (!id || (CFG.post && id !== want)) {
        $("#er").textContent =
          "This is not the link to the launch post from @" + CFG.handle + ".";
        return;
      }
      gate(2);
    };
    $("#go").onclick = go;
    $("#pl").onkeydown = (e) => {
      if (e.key === "Enter") go();
    };
  }
  if (n == 2) {
    g.innerHTML =
      head("Step 02 / 02", "Follow") +
      `<h3>Follow @${CFG.handle}.</h3><p>The next free ${CFG.noun} drops there first.</p>
<a class="g-open" id="fo" href="https://x.com/intent/follow?screen_name=${CFG.handle}" target="_blank" rel="noopener"><span>Follow on X</span><span>↗</span></a>
<button class="g-go" id="dn" disabled><span>I follow. Unlock</span><span>→</span></button>
<div class="g-fine">The link is checked in your browser. We take your word for the follow.</div>`;
    $("#fo").onclick = () =>
      setTimeout(() => ($("#dn").disabled = false), 1200);
    $("#dn").onclick = () => {
      store.set();
      unlocked = true;
      gate(3);
      document.body.classList.add("unl");
      window.onUnlock && onUnlock();
    };
  }
  if (n == 3) {
    g.innerHTML = `<div class="g-head"><span>Access granted</span><span>${CFG.post ? "This browser" : "Open access"}</span></div><div class="g-bar"><i style="width:100%"></i></div><h3>The ${CFG.noun} is open.</h3><p>Everything below is unlocked. Bookmark this page.</p><a class="g-go" href="#collection"><span>Start browsing</span><span>↓</span></a>`;
  }
}
function boot() {
  if (unlocked) {
    document.body.classList.add("unl");
    gate(3);
  } else gate(1);
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.12 },
  );
  document.querySelectorAll(".rv").forEach((e) => io.observe(e));
  requestAnimationFrame(() => document.body.classList.add("ready"));
}
function toGate() {
  $("#gate").scrollIntoView({ behavior: "smooth", block: "center" });
  $("#gate").classList.remove("pulse");
  void $("#gate").offsetWidth;
  $("#gate").classList.add("pulse");
}
