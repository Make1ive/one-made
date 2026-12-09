
(() => {
  "use strict";
  const d = document;
  const root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  const hdr = $("[data-hdr]");
  if (hdr) {
    const solid = () => hdr.classList.toggle("is-solid", scrollY > 16);
    addEventListener("scroll", solid, { passive: true });
    solid();
    const btn = $("[data-menu-btn]", hdr);
    const set = (open) => {
      hdr.classList.toggle("is-open", open);
      root.classList.toggle("menu-open", open);
      btn.setAttribute("aria-expanded", String(open));
    };
    const close = () => set(false);
    btn.addEventListener("click", () => set(!hdr.classList.contains("is-open")));
    matchMedia("(min-width: 900px)").addEventListener?.("change", close);
    $$(".nav a", hdr).forEach((a) => a.addEventListener("click", close));
    addEventListener("keydown", (e) => e.key === "Escape" && close());
  }

  const rv = $$(".rv");
  if ("IntersectionObserver" in window && !reduce.matches) {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          io.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -7% 0px", threshold: 0.06 }
    );
    rv.forEach((el) => io.observe(el));
  } else {
    rv.forEach((el) => el.classList.add("in"));
  }

  const heroH = $("[data-fit]");
  if (heroH) {
    const fitHero = () => {
      heroH.style.fontSize = "";
      const room = heroH.parentElement.clientWidth;
      const w = Math.max(...$$(".hero__l", heroH).map((l) => l.getBoundingClientRect().width), 0);
      if (room && w > room + 0.5) heroH.style.fontSize = `${Math.floor((parseFloat(getComputedStyle(heroH).fontSize) * room * 100) / w) / 100}px`;
    };
    if ("ResizeObserver" in window) new ResizeObserver(fitHero).observe(heroH.parentElement);
    else addEventListener("resize", fitHero);
    d.fonts?.ready.then(fitHero);
    fitHero();
  }

  const big = $(".ftr__big"), bigIn = big && $("span", big);
  if (bigIn) {
    const fit = () => {
      big.style.fontSize = "100px";
      const w = bigIn.getBoundingClientRect().width;
      big.style.fontSize = w ? `${Math.min(280, (100 * big.clientWidth) / w) * 0.995}px` : "";
    };
    bigIn.style.display = "inline-block";
    if ("ResizeObserver" in window) new ResizeObserver(fit).observe(big.parentElement);
    else addEventListener("resize", fit);
    d.fonts?.ready.then(fit);
    fit();
  }

  $$("[data-gal]").forEach((gal) => {
    const track = $(".gal__track", gal);
    const slides = $$("figure", track);
    const thumbs = $$("[data-gal-to]", gal);
    const mark = (i) => thumbs.forEach((t, k) => (k === i ? t.setAttribute("aria-current", "true") : t.removeAttribute("aria-current")));
    thumbs.forEach((t, i) =>
      t.addEventListener("click", () => {
        track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft, behavior: reduce.matches ? "auto" : "smooth" });
        mark(i);
      })
    );
    let tm = 0;
    track.addEventListener(
      "scroll",
      () => {
        clearTimeout(tm);
        tm = setTimeout(() => mark(Math.round(track.scrollLeft / (slides[0].offsetWidth + 10))), 90);
      },
      { passive: true }
    );
  });

  const VI = {
    play: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5v9l7.5-4.5z"/></svg>',
    pause: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 1.5h2.6v9H2.5zM6.9 1.5h2.6v9H6.9z"/></svg>',
    replay:
      '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.4 3.9A4.3 4.3 0 1 1 1.7 6.6" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M1 1.4v3.7h3.7z"/></svg>',
    on: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 4.25h2.25L6.5 1.5v9L3.25 7.75H1z"/><path d="M8.2 3.6a3.4 3.4 0 0 1 0 4.8M9.6 2.2a5.4 5.4 0 0 1 0 7.6" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>',
    off: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 4.25h2.25L6.5 1.5v9L3.25 7.75H1z"/><path d="M8 4.3l3 3.4M11 4.3l-3 3.4" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>',
  };
  const films = [];
  $$("[data-vid]").forEach((box) => {
    const v = $("video", box), go = $("[data-vid-go]", box), ctl = $(".vid__ctl", box);
    const bPlay = $("[data-vid-play]", box), bSound = $("[data-vid-sound]", box);
    if (!v || !go || !ctl || !bPlay || !bSound) return;
    films.push(v);
    v.controls = false;
    v.muted = true;
    go.hidden = false;
    ctl.hidden = false;
    const auto = !reduce.matches && "IntersectionObserver" in window;
    let started = false;
    let failed = !auto;
    let held = false;
    const showPoster = () => box.dataset.poster && !v.poster && (v.poster = box.dataset.poster);
    const paint = () => {
      const st = v.ended ? "replay" : v.paused ? "play" : "pause";
      bPlay.innerHTML = VI[st] + `<span>${{ replay: "Replay", play: "Play", pause: "Pause" }[st]}</span>`;
      bSound.innerHTML = (v.muted ? VI.off : VI.on) + `<span>${v.muted ? "Sound off" : "Sound on"}</span>`;
      bSound.setAttribute("aria-pressed", String(!v.muted));
      box.classList.toggle("is-idle", v.ended || (!started && failed));
    };
    const run = () => {
      if (v.ended) v.currentTime = 0;
      const pr = v.play();
      if (pr) pr.catch(() => ((failed = true), showPoster(), paint()));
    };

    const loud = () => {
      held = false;
      v.currentTime = 0;
      v.muted = false;
      run();
    };
    go.addEventListener("click", loud);
    v.addEventListener("click", () => (v.muted ? loud() : bPlay.click()));
    bPlay.addEventListener("click", () => {
      if (v.paused || v.ended) {
        held = false;
        run();
      } else {
        held = true;
        v.pause();
      }
    });
    bSound.addEventListener("click", () => {
      v.muted = !v.muted;
      if (!v.muted && (v.paused || v.ended)) {
        held = false;
        run();
      }
      paint();
    });

    const solo = () => {
      if (v.muted || v.paused) return;
      films.forEach((o) => o !== v && !o.paused && o.pause());
      pauseYT();
    };
    v.addEventListener("play", () => {
      started = true;
      box.classList.remove("is-done");
      solo();
    });
    v.addEventListener("volumechange", solo);
    ["play", "pause", "ended", "volumechange"].forEach((ev) => v.addEventListener(ev, paint));

    v.addEventListener("ended", () => {
      if (!box.dataset.poster) return;
      let still = $(".vid__still", box);
      if (!still) {
        still = d.createElement("img");
        still.className = "vid__still";
        still.alt = "";
        still.decoding = "async";
        still.src = box.dataset.poster;
        box.insertBefore(still, go);
        still.getBoundingClientRect();
      }
      box.classList.add("is-done");
    });
    paint();
    if (!auto) {
      showPoster();
      return;
    }
    new IntersectionObserver(
      ([en]) => {
        if (en.isIntersecting) {
          if (!held && v.paused && !v.ended) run();
        } else if (!v.paused) v.pause();
      },
      { threshold: 0.35 }
    ).observe(v);
  });

  const yts = [];
  if (/^https?:$/.test(location.protocol)) {
    $$("[data-yt]").forEach((box) => {
      const f = d.createElement("iframe");
      f.src = `https://www.youtube-nocookie.com/embed/${box.dataset.yt}?rel=0&playsinline=1&enablejsapi=1&hl=en`;
      f.title = box.dataset.ytTitle || "YouTube video";
      f.loading = "lazy";
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      f.referrerPolicy = "strict-origin-when-cross-origin";
      f.allowFullscreen = true;
      box.replaceChildren(f);
      yts.push(f);
    });

    window.addEventListener("blur", () =>
      setTimeout(() => yts.includes(d.activeElement) && films.forEach((v) => v.paused || v.muted || v.pause()))
    );
  }
  function pauseYT() {
    yts.forEach((f) =>
      f.contentWindow?.postMessage('{"event":"command","func":"pauseVideo","args":""}', "https://www.youtube-nocookie.com")
    );
  }

  const cv = $("[data-trails]");
  if (cv && cv.getContext) {
    const ctx = cv.getContext("2d");
    const N = 340;
    const LANES = [
      { o: -1.0, dir: -1, rgb: "255,233,188" },
      { o: -0.42, dir: -1, rgb: "226,186,112" },
      { o: 0.42, dir: 1, rgb: "232,68,48" },
      { o: 1.0, dir: 1, rgb: "184,40,28" },
    ];
    let W = 0, H = 0, dpr = 1, P = null, lanes = [], base = null;
    let raf = 0, seen = true, last = 0, clock = 0;

    const params = () =>
      H > W * 1.05
        ? { vx: 0.62, hz: 0.2, near: 1.03, sx: W * 0.62, len: 11, d: 0.62, wl: 3.5, ph: 2.0, half: 0.2 }
        : { vx: 0.775, hz: 0.14, near: 1.12, sx: W * 0.27, len: 12, d: 0.6, wl: 3.7, ph: 2.3, half: 0.16 };

    const idx = (z) => (z <= 0 ? 0 : ((1 - 1 / (1 + P.d * z)) / (1 - P.kFar)) * (N - 1));

    function build() {
      const r = cv.getBoundingClientRect();
      if (!r.width || !r.height) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width;
      H = r.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      P = params();
      P.kFar = 1 / (1 + P.d * P.len);

      cv.parentElement.style.setProperty("--vx", `${P.vx * 100}%`);
      cv.parentElement.style.setProperty("--hz", `${P.hz * 100}%`);
      const w = (2 * Math.PI) / P.wl;
      lanes = LANES.map((ln) => {
        const L = { x: new Float32Array(N), y: new Float32Array(N), k: new Float32Array(N) };
        for (let i = 0; i < N; i++) {
          const kc = 1 - (i / (N - 1)) * (1 - P.kFar);
          const z = (1 / kc - 1) / P.d;
          const X = Math.sin(w * z + P.ph);
          const slope = w * Math.cos(w * z + P.ph);
          const inv = 1 / Math.hypot(1, slope);
          const Xl = X + ln.o * P.half * inv;
          const Zl = Math.max(z - ln.o * P.half * slope * inv, -0.6 / P.d);
          const k = 1 / (1 + P.d * Zl);
          L.x[i] = P.vx * W + Xl * k * P.sx;
          L.y[i] = P.hz * H + ((P.near - P.hz) * H * (k - P.kFar)) / (1 - P.kFar);
          L.k[i] = Math.min(1, k);
        }
        return L;
      });

      base = d.createElement("canvas");
      base.width = cv.width;
      base.height = cv.height;
      const b = base.getContext("2d");
      b.setTransform(dpr, 0, 0, dpr, 0, 0);
      b.lineJoin = "round";
      const CH = 10;
      lanes.forEach((L, li) => {
        for (let i = 0; i < N - 1; i += CH) {
          const j = Math.min(N - 1, i + CH);
          const k = L.k[(i + j) >> 1];
          b.beginPath();
          b.moveTo(L.x[i], L.y[i]);
          for (let q = i + 1; q <= j; q++) b.lineTo(L.x[q], L.y[q]);
          b.strokeStyle = `rgba(${LANES[li].rgb},${(0.06 + 0.2 * k).toFixed(3)})`;
          b.lineWidth = 0.6 + 1.6 * k;
          b.stroke();
          b.strokeStyle = `rgba(${LANES[li].rgb},${(0.012 + 0.045 * k).toFixed(3)})`;
          b.lineWidth = 3 + 13 * k;
          b.stroke();
        }
      });
    }

    function seg(L, a, b) {
      a = Math.max(0, a);
      b = Math.min(N - 1, b);
      if (b - a < 0.01) return false;
      const i0 = Math.floor(a), i1 = Math.floor(b);
      const n0 = Math.min(i0 + 1, N - 1), n1 = Math.min(i1 + 1, N - 1);
      ctx.moveTo(L.x[i0] + (L.x[n0] - L.x[i0]) * (a - i0), L.y[i0] + (L.y[n0] - L.y[i0]) * (a - i0));
      for (let i = i0 + 1; i <= i1; i++) ctx.lineTo(L.x[i], L.y[i]);
      ctx.lineTo(L.x[i1] + (L.x[n1] - L.x[i1]) * (b - i1), L.y[i1] + (L.y[n1] - L.y[i1]) * (b - i1));
      return true;
    }

    const comets = [];
    LANES.forEach((ln, li) => {
      for (let c = 0; c < 3; c++) {
        comets.push({ li, z0: c / 3 + li * 0.17, v: 1.0 + ((li * 7 + c * 3) % 5) * 0.12, len: 1.5 + ((li + c) % 3) * 0.5 });
      }
    });

    function draw(t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
      if (base) ctx.drawImage(base, 0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const M = 9;
      for (const c of comets) {
        const ln = LANES[c.li], L = lanes[c.li];
        const span = P.len + c.len;
        const u = (((c.z0 * span + c.v * t) % span) + span) % span;
        const head = ln.dir > 0 ? u : P.len - u;
        const tail = ln.dir > 0 ? u - c.len : head + c.len;
        for (let m = 0; m < M; m++) {
          const za = tail + (head - tail) * (m / M);
          const zb = tail + (head - tail) * ((m + 1) / M);
          const ia = idx(Math.min(za, zb)), ib = idx(Math.max(za, zb));
          const k = L.k[Math.max(0, Math.min(N - 1, Math.round((ia + ib) / 2)))];
          const a = Math.pow((m + 1) / M, 1.7) * (0.3 + 0.7 * k);
          ctx.beginPath();
          if (!seg(L, ia, ib)) continue;
          ctx.strokeStyle = `rgba(${ln.rgb},${(a * 0.17).toFixed(3)})`;
          ctx.lineWidth = 4 + 11 * k;
          ctx.stroke();
          ctx.strokeStyle = `rgba(${ln.rgb},${(a * 0.95).toFixed(3)})`;
          ctx.lineWidth = 0.9 + 2.3 * k;
          ctx.stroke();
        }
      }
    }

    function frame(now) {
      raf = 0;
      if (!seen || d.hidden) return;
      clock += Math.min(64, now - (last || now)) / 1000;
      last = now;
      draw(clock);
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (reduce.matches) {
        draw(2.6);
        return;
      }
      last = 0;
      if (!raf) raf = requestAnimationFrame(frame);
    }
    const rebuild = () => {
      build();
      if (P) (reduce.matches || !seen) ? draw(clock || 2.6) : start();
    };
    if ("ResizeObserver" in window) new ResizeObserver(rebuild).observe(cv);
    else addEventListener("resize", rebuild);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((es) => {
        seen = es[0].isIntersecting;
        if (seen && P) start();
      }).observe(cv);
    }
    d.addEventListener("visibilitychange", () => !d.hidden && P && start());
    reduce.addEventListener?.("change", () => P && start());
    rebuild();
  }

  const dataEl = $("#shop-data");
  const data = dataEl ? JSON.parse(dataEl.textContent) : null;

  const SRC_KEY = "euc-parts-src";
  const SRC_TTL = 30 * 864e5;
  function captureSource() {
    const now = Date.now();
    const cut = (s, n = 80) => String(s || "").trim().slice(0, n);
    let stored = null;
    try {
      stored = JSON.parse(localStorage.getItem(SRC_KEY) || "null");
    } catch {}
    if (!stored || !stored.first || now - (stored.last?.ts || stored.first.ts || 0) > SRC_TTL) stored = null;

    const q = new URLSearchParams(location.search);
    const ref = cut(q.get("ref") || q.get("via") || q.get("from"));
    const utmSource = cut(q.get("utm_source"));
    const utmMedium = cut(q.get("utm_medium"));
    const utmCampaign = cut(q.get("utm_campaign"));
    const utmContent = cut(q.get("utm_content"));
    let extRef = "";
    if (d.referrer) {
      try {
        const u = new URL(d.referrer);
        if ((u.protocol === "http:" || u.protocol === "https:") && u.hostname !== location.hostname) {
          extRef = cut(u.origin + (u.pathname === "/" ? "/" : u.pathname), 140);
        }
      } catch {}
    }
    const landing = cut(location.pathname || "/", 120);
    const hasTag = !!(ref || utmSource || utmMedium || utmCampaign || utmContent);
    const touch = hasTag || extRef ? { ts: now, ref, utmSource, utmMedium, utmCampaign, utmContent, extRef, landing } : null;

    if (!stored) {
      stored = { first: touch || { ts: now, direct: true, landing }, last: touch || null };
    } else if (touch) {
      stored.last = touch;
    }
    try {
      localStorage.setItem(SRC_KEY, JSON.stringify(stored));
    } catch {}
    return stored;
  }
  const srcState = captureSource();
  function fmtTouch(t) {
    if (!t) return "";
    const parts = [];
    if (t.ref) parts.push(`ref=${t.ref}`);
    const utm = [t.utmSource, t.utmMedium, t.utmCampaign, t.utmContent].filter(Boolean);
    if (utm.length) parts.push(`utm=${utm.join("/")}`);
    if (t.extRef) parts.push(`from=${t.extRef}`);
    if (!parts.length) parts.push("direct");
    if (t.landing) parts.push(`landed=${t.landing}`);
    return parts.join(" · ");
  }
  function attrSummary() {
    if (!srcState || !srcState.first) return "";
    const a = fmtTouch(srcState.first);
    const b = srcState.last ? fmtTouch(srcState.last) : "";
    return b && b !== a ? `first: ${a} | last: ${b}` : a;
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = d.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;left:-9999px;top:0";
      d.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = d.execCommand("copy");
      } catch {}
      ta.remove();
      return ok;
    }
  }
  $$("[data-waitlist]").forEach((form) => {
    if (!data) return;
    const part = form.elements.part, variant = form.elements.variant;
    const vWrap = $("[data-variant-wrap]", form);
    const submitBtn = $('button[type="submit"]', form);
    const copyBtn = $("[data-copy]", form), status = $("[data-status]", form);
    const cur = () => data.parts.find((p) => p.slug === part.value) || data.parts[0];
    const reach = data.email
      ? `email ${data.email}`
      : data.telegram
        ? `message on Telegram (@${data.telegram.replace(/^https?:\/\/t\.me\//, "")})`
        : "contact the shop";
    const Reach = reach[0].toUpperCase() + reach.slice(1);

    const pre = form.dataset.part || new URLSearchParams(location.search).get("part");
    if (pre && Array.from(part.options).some((o) => o.value === pre)) part.value = pre;

    function sync() {
      const p = cur();
      vWrap.hidden = !p.variants.length;
      variant.replaceChildren(...p.variants.map((v) => new Option(v, v)));
      status.textContent = "";
      copyBtn.hidden = true;
    }
    part.addEventListener("change", sync);
    sync();

    function compose() {
      const p = cur(), f = new FormData(form);
      const v = (k) => String(f.get(k) || "").trim();
      const ver = p.variants.length ? v("variant") : "";
      const src = attrSummary();
      const lines = [
        "WAITLIST REQUEST",
        "",
        `Part: ${p.name}`,
        ver ? `Version: ${ver}` : null,
        `Name: ${v("name")}`,
        `Email: ${v("email")}`,
        v("notes") ? `Notes: ${v("notes")}` : null,
        src ? "" : null,
        src ? `Source: ${src}` : null,
      ].filter((x) => x !== null);
      return {
        p,
        ver,
        name: v("name"),
        email: v("email"),
        source: src,
        subject: `Waitlist: ${p.name}${ver ? ` (${ver})` : ""}`,
        body: lines.join("\n"),
      };
    }
    const valid = () => form.checkValidity() || (form.reportValidity(), false);

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!valid()) return;
      const req = compose();
      if (!data.ordersKey) {
        status.textContent = `Waitlist requests can't be sent from this page yet. ${Reach} or copy your request below.`;
        copyBtn.hidden = false;
        return;
      }
      submitBtn.disabled = true;
      status.textContent = "Joining waitlist…";
      copyBtn.hidden = true;
      try {
        const r = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: data.ordersKey,
            subject: req.subject,
            from_name: data.brand,
            replyto: req.email,
            botcheck: "",
            part: req.p.name,
            name: req.name,
            email: req.email,
            source: req.source,
            message: req.body,
          }),
        });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.success) {
          status.textContent = `You're on the waitlist for ${req.p.name}. An email will go to ${req.email} when it's ready.`;
          form.elements.notes.value = "";
          return;
        }
        status.textContent = `The request did not go through${j.message ? ` (${j.message})` : ""}. Try again, or ${reach}.`;
        copyBtn.hidden = false;
      } catch {
        status.textContent = `No connection. Try again, or ${reach}.`;
        copyBtn.hidden = false;
      } finally {
        submitBtn.disabled = false;
      }
    });

    copyBtn.addEventListener("click", async () => {
      if (!valid()) return;
      const { subject, body } = compose();
      const ok = await copyText(`${subject}\n\n${body}`);
      status.textContent = ok ? "Copied. Paste it into an email or a message." : "Could not copy automatically. Select the fields and copy them by hand.";
    });
  });

  const CART_KEY = "euc-parts-cart";
  const QMAX = 20;
  const partBy = (slug) => (data ? data.parts.find((p) => p.slug === slug) : null);
  const sellable = (p) => !!p && p.status === "available";
  const money = (n) =>
    "$" + n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
  const clampQty = (n) => Math.min(QMAX, Math.max(1, Math.round(Number(n)) || 1));

  function cartLoad() {
    let raw = [];
    try {
      raw = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    } catch {}
    const out = [];
    for (const it of Array.isArray(raw) ? raw : []) {
      const p = partBy(it && it.slug);
      if (!sellable(p)) continue;
      const variant = p.variants.includes(it.variant) ? it.variant : p.variants[0] || "";
      const same = out.find((x) => x.slug === p.slug && x.variant === variant);
      if (same) same.qty = clampQty(same.qty + clampQty(it.qty));
      else out.push({ slug: p.slug, variant, qty: clampQty(it.qty) });
    }
    return out;
  }
  function cartStore(items) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {}
  }
  const cartCount = (items) => items.reduce((s, x) => s + x.qty, 0);
  function cartTotal(items) {
    let sum = 0, open = false;
    for (const x of items) {
      const p = partBy(x.slug);
      if (p.price == null) open = true;
      else sum += p.price * x.qty;
    }
    return money(sum) + (open ? " + price on request" : "");
  }
  const unit = (p) => (p.price == null ? "price on request" : money(p.price));
  const el = (tag, cls, text) => {
    const e = d.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  function paintCount(items) {
    const n = cartCount(items);
    $$("[data-cart-count]").forEach((e) => {
      e.textContent = n;
      e.hidden = !n;
    });
  }

  function paintBox(items) {
    $$("[data-cartbox]").forEach((box) => {
      const base = box.dataset.root || "";
      $("[data-cartbox-list]", box).replaceChildren(
        ...items.map((x) => {
          const p = partBy(x.slug);
          const li = el("li");
          const a = el("a", null, p.name + (x.variant ? ` · ${x.variant}` : ""));
          a.href = base + p.path;
          li.append(a, el("span", null, `${x.qty} × ${unit(p)}`));
          return li;
        })
      );
      const empty = !items.length;
      const emptyText = $("[data-cartbox-empty]", box);
      const lineup = $("[data-cartbox-lineup]", box);
      if (emptyText) emptyText.hidden = !empty;
      if (lineup) lineup.hidden = !empty;
      $("[data-cartbox-sum]", box).hidden = empty;
      $("[data-cartbox-go]", box).hidden = empty;
      $("[data-cartbox-total]", box).textContent = cartTotal(items);

      const add = $("[data-cartbox-add]", box);
      if (add) {
        add.hidden = items.some((x) => x.slug === box.dataset.cartboxPart);
        add.classList.toggle("btn--line", !empty);
      }
    });
  }

  const cartEl = $("[data-cart]");

  let cartLocked = false;
  function paintCart(items) {
    if (!cartEl) return;
    const base = cartEl.dataset.root || "";
    $("[data-cart-list]", cartEl).replaceChildren(...items.map((x, i) => cartLine(items, x, i, base)));
    cartEl.classList.toggle("is-locked", cartLocked);
    if (cartLocked) $$("[data-cart-list] button, [data-cart-list] input, [data-cart-list] select", cartEl).forEach((e) => (e.disabled = true));
    const empty = !items.length;
    $("[data-cart-empty]", cartEl).hidden = !empty;
    $("[data-cart-sum]", cartEl).hidden = empty;
    $("[data-cart-total]", cartEl).textContent = cartTotal(items);
  }
  function cartLine(items, x, i, base) {
    const p = partBy(x.slug);
    const li = el("li", "cline");
    const href = base + p.path;
    const img = el("a", "cline__img");
    img.href = href;
    img.tabIndex = -1;
    img.setAttribute("aria-hidden", "true");
    if (p.thumb) {
      const im = el("img");
      im.src = base + p.thumb;
      im.alt = "";
      if (p.thumbW && p.thumbH) {
        im.width = p.thumbW;
        im.height = p.thumbH;
      }
      im.loading = "lazy";
      im.decoding = "async";
      img.append(im);
    }
    const main = el("div", "cline__main");
    const name = el("a", "cline__name", p.name);
    name.href = href;

    main.append(name);
    if (p.variants.length) {
      const lab = el("label", "cline__var");
      lab.append(el("span", "vh", "Version"));
      const sel = el("select");
      sel.id = `cart-var-${i}`;
      sel.name = `variant-${p.slug}`;
      sel.append(...p.variants.map((v) => new Option(v, v, false, v === x.variant)));
      sel.addEventListener("change", () => {
        x.variant = sel.value;
        cartStore(items);
        cartPaint();
      });
      lab.append(sel);
      main.append(lab);
    }
    const sum = el("b", "cline__sum", p.price == null ? "On request" : money(p.price * x.qty));
    const qty = el("div", "qty");
    const minus = el("button", null, "−");
    const plus = el("button", null, "+");
    const inp = el("input");
    minus.type = plus.type = "button";
    minus.setAttribute("aria-label", "One less");
    plus.setAttribute("aria-label", "One more");
    Object.assign(inp, {
      id: `cart-qty-${i}`,
      name: `qty-${p.slug}`,
      type: "number",
      min: "1",
      max: String(QMAX),
      value: String(x.qty),
      inputMode: "numeric",
    });
    inp.setAttribute("aria-label", `Quantity, ${p.name}`);

    const minusLabel = () => minus.setAttribute("aria-label", x.qty <= 1 ? `Remove ${p.name}` : "One less");
    const setQty = (n) => {
      x.qty = clampQty(n);
      inp.value = String(x.qty);
      minusLabel();
      plus.disabled = x.qty >= QMAX;
      sum.textContent = p.price == null ? "On request" : money(p.price * x.qty);
      cartStore(items);
      paintCount(items);
      paintBox(items);
      $("[data-cart-total]", cartEl).textContent = cartTotal(items);
    };
    const remove = () => {
      items.splice(i, 1);
      cartStore(items);
      cartPaint();
      $("[data-cart-list] .qty input, [data-cart-empty] a", cartEl)?.focus();
    };
    minus.addEventListener("click", () => (x.qty <= 1 ? remove() : setQty(x.qty - 1)));
    plus.addEventListener("click", () => setQty(x.qty + 1));
    inp.addEventListener("change", () => setQty(inp.value));
    minusLabel();
    plus.disabled = x.qty >= QMAX;
    qty.append(minus, inp, plus);
    const rm = el("button", "cline__rm", "Remove");
    rm.type = "button";
    rm.setAttribute("aria-label", `Remove ${p.name}`);
    rm.addEventListener("click", remove);
    li.append(img, main, qty, sum, rm);
    return li;
  }

  function cartPaint() {
    const items = cartLoad();
    paintCount(items);
    paintBox(items);
    paintCart(items);
  }

  if (data) {

    if (cartEl) {
      const q = new URLSearchParams(location.search);
      const p = partBy(q.get("add"));
      if (q.has("add")) {
        const items = cartLoad();
        if (sellable(p) && !items.some((x) => x.slug === p.slug)) {
          items.push({ slug: p.slug, variant: p.variants[0] || "", qty: 1 });
          cartStore(items);
        }
        q.delete("add");
        const rest = q.toString();
        try {
          history.replaceState(null, "", location.pathname + (rest ? `?${rest}` : "") + location.hash);
        } catch {}
      }
    }
    cartPaint();
    addEventListener("storage", (e) => e.key === CART_KEY && cartPaint());

    addEventListener("pageshow", (e) => e.persisted && cartPaint());

    $$("[data-cart-add]").forEach((b) => {
      const p = partBy(b.dataset.cartAdd);
      if (!sellable(p)) return;
      const label = b.textContent;
      let t = 0;
      b.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault();
        const items = cartLoad();
        const variant = p.variants[0] || "";
        const same = items.find((x) => x.slug === p.slug && x.variant === variant);
        if (same) same.qty = clampQty(same.qty + 1);
        else items.push({ slug: p.slug, variant, qty: 1 });
        cartStore(items);
        cartPaint();
        b.style.minWidth = `${b.offsetWidth}px`;
        b.textContent = "Added";
        clearTimeout(t);
        t = setTimeout(() => (b.textContent = label), 1600);
      });
    });

    const co = $("[data-co]");
    if (co && cartEl) {
      const ORDER_KEY = "euc-parts-order";
      const steps = { details: $('[data-co-step="details"]', co), pay: $('[data-co-step="pay"]', co), done: $('[data-co-step="done"]', co) };
      const form = steps.details;
      const st1 = $("[data-co-status]", steps.details), st2 = $("[data-co-status]", steps.pay);
      const copyBtn = $("[data-co-copy]", steps.pay);
      const orderLoad = () => {
        try {
          const o = JSON.parse(localStorage.getItem(ORDER_KEY) || "null");
          return o && o.id ? o : null;
        } catch {
          return null;
        }
      };
      const orderStore = (o) => {
        try {
          if (o) localStorage.setItem(ORDER_KEY, JSON.stringify(o));
          else localStorage.removeItem(ORDER_KEY);
        } catch {}
      };
      const sig = (items) => items.map((x) => `${x.slug}|${x.variant}|${x.qty}`).join(",");

      const newId = () => {
        const t = new Date(), p2 = (n) => String(n).padStart(2, "0");
        const abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
        const rnd = window.crypto?.getRandomValues ? Array.from(crypto.getRandomValues(new Uint32Array(4))) : [0, 0, 0, 0].map(() => Math.floor(Math.random() * 1e9));
        const pre = (data.brand.match(/[A-Za-z]+/g) || ["O"]).map((w) => w[0].toUpperCase()).join("");
        return `${pre}-${p2(t.getFullYear() % 100)}${p2(t.getMonth() + 1)}${p2(t.getDate())}-${rnd.map((v) => abc[v % abc.length]).join("")}`;
      };

      const sendLine = (o, via) => {
        const to = data.payTo[o.method] || {};
        const line = `Send ${o.totalText}${via ? ` with ${o.method}` : ""} to ${to.handle || to.name || "—"}.`;
        return to.handle && to.name ? `${line} The recipient's name is ${to.name}.` : line;
      };
      const show = (step) => {
        for (const [k, node] of Object.entries(steps)) node.hidden = k !== step;
        cartLocked = step !== "details";
        cartEl.closest(".order")?.classList.toggle("is-done", step === "done");
        cartPaint();
      };
      const orderText = (o) => {
        const c = o.customer;
        const lines = [`ORDER ${o.id}: the buyer says the payment is sent. Check it before shipping.`, ""];
        o.items.forEach((x, i) => lines.push(`${i + 1}. ${x.name}${x.variant ? ` (${x.variant})` : ""}: ${x.qty} × ${money(x.price)}`));
        lines.push(`Total: ${o.totalText}, free shipping in the US`, `Payment: ${o.method}`, "", `Name: ${c.name}`, `Email: ${c.email}`, "Ship to:", `  ${c.addr1}`);
        if (c.addr2) lines.push(`  ${c.addr2}`);
        lines.push(`  ${c.city}, ${c.state} ${c.zip}`);
        if (c.notes) lines.push("", `Notes: ${c.notes}`);
        if (o.source) lines.push("", `Source: ${o.source}`);
        return lines.join("\n");
      };
      const copyRow = (label, value, copy) => {
        const row = el("div");
        const dd = el("dd");
        dd.append(el("span", null, value));
        if (copy && value && value !== "—") {
          const b = el("button", "pay__copy", "Copy");
          b.type = "button";
          b.setAttribute("aria-label", `Copy ${label.toLowerCase()}`);
          b.addEventListener("click", async () => {
            b.textContent = (await copyText(value)) ? "Copied" : "Copy by hand";
            setTimeout(() => (b.textContent = "Copy"), 1800);
          });
          dd.append(b);
        }
        row.append(el("dt", null, label), dd);
        return row;
      };
      const fillPay = (o) => {
        const to = data.payTo[o.method] || {};
        $$("[data-co-order]", co).forEach((e) => (e.textContent = o.id));

        if (form.elements.pay) form.elements.pay.value = o.method;

        const send = sendLine(o);
        const list =
          o.method === "Zelle"
            ? [
                send,

                { must: "If your bank asks what the payment is for, choose a payment to a friend, not a purchase." },
                "Leave the memo empty. No comments with the payment.",
                "Come back here and press the button below.",
              ]
            : o.method === "PayPal"
              ? [
                  send,

                  { must: "Send it strictly as For friends and family, with no comments." },
                  "If it comes as For goods and services, PayPal takes a fee from the total. In that case the payment will be canceled and refunded.",
                  "Come back here and press the button below.",
                ]
              : [sendLine(o, true), "No comments with the payment.", "Come back here and press the button below."];
        $("[data-co-steps]", steps.pay).replaceChildren(...list.map((t) => (t.must ? el("li", "pay__must", t.must) : el("li", null, t))));

        $("[data-co-to]", steps.pay).replaceChildren(

          ...[copyRow("Amount", o.totalText, true), to.name && copyRow("Recipient", to.name, false), to.handle && copyRow(o.method, to.handle, true)].filter(Boolean)
        );
        $$("[data-co-howto]", steps.pay).forEach((e) => (e.hidden = e.dataset.coHowto !== o.method));
        st2.textContent = "";
        copyBtn.hidden = true;
      };
      const fillDone = (o) => {
        $$("[data-co-order]", co).forEach((e) => (e.textContent = o.id));
        $("[data-co-email]", steps.done).textContent = o.customer.email;
        $("[data-co-list]", steps.done).replaceChildren(
          ...o.items.map((x) => el("li", null, `${x.name}${x.variant ? ` (${x.variant})` : ""} × ${x.qty}`)),
          el("li", "done__total", `${o.totalText} with ${o.method}, free shipping in the US`)
        );
      };
      const prefill = (c) => {
        if (!c) return;
        for (const [k, v] of Object.entries(c)) {
          const f = form.elements[k];
          if (f && !f.value && v) f.value = v;
        }
      };
      async function sendOrder(o) {

        const reach = data.email
          ? `email ${data.email}`
          : data.telegram
            ? `message on Telegram (@${data.telegram.replace(/^https?:\/\/t\.me\//, "")})`
            : "contact the shop";
        const Reach = reach[0].toUpperCase() + reach.slice(1);
        if (!data.ordersKey) return `Orders can't be sent from this page yet. ${Reach} with your order number ${o.id}.`;
        try {
          const r = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({
              access_key: data.ordersKey,
              subject: `New order ${o.id}`,
              from_name: data.brand,
              replyto: o.customer.email,
              botcheck: "",
              order: o.id,
              source: o.source || "",
              message: orderText(o),
            }),
          });
          const j = await r.json().catch(() => ({}));
          if (r.ok && j.success) return true;
          return `The order did not go through${j.message ? ` (${j.message})` : ""}. Try again, or ${reach} with your order number ${o.id}.`;
        } catch {
          return `No connection. Try again, or ${reach} with your order number ${o.id}.`;
        }
      }

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        st1.textContent = "";
        const items = cartLoad();
        if (!items.length) {
          st1.textContent = "Your cart is empty. Add a part from the lineup first.";
          return;
        }
        if (items.some((x) => partBy(x.slug).price == null)) {
          st1.textContent = "One of the parts has no price yet. Reach out by email about it first.";
          return;
        }
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
        const f = new FormData(form);
        const v = (k) => String(f.get(k) || "").trim();
        const total = items.reduce((s, x) => s + partBy(x.slug).price * x.qty, 0);
        const prev = orderLoad();
        const o = {
          id: prev && prev.step !== "done" ? prev.id : newId(),
          step: "pay",
          created: new Date().toISOString(),
          items: items.map((x) => ({ ...x, name: partBy(x.slug).name, price: partBy(x.slug).price })),
          sig: sig(items),
          total,
          totalText: money(total),
          method: v("pay"),
          source: attrSummary(),
          customer: { name: v("name"), email: v("email"), addr1: v("addr1"), addr2: v("addr2"), city: v("city"), state: v("state"), zip: v("zip"), notes: v("notes") },
        };
        orderStore(o);
        fillPay(o);
        show("pay");
        steps.pay.scrollIntoView({ block: "start", behavior: reduce.matches ? "auto" : "smooth" });
      });
      $("[data-co-back]", steps.pay).addEventListener("click", () => {
        const o = orderLoad();
        if (o) {
          o.step = "details";
          orderStore(o);
        }
        show("details");
        form.elements.name.focus({ preventScroll: true });
      });
      $("[data-co-paid]", steps.pay).addEventListener("click", async (e) => {
        const o = orderLoad();
        if (!o || o.step !== "pay") return show("details");
        const btn = e.currentTarget;
        btn.disabled = true;
        st2.textContent = "Sending your order…";
        const res = await sendOrder(o);
        btn.disabled = false;
        if (res === true) {
          o.step = "done";
          o.sent = new Date().toISOString();
          orderStore(o);
          cartStore([]);
          fillDone(o);
          show("done");
          steps.done.scrollIntoView({ block: "start", behavior: reduce.matches ? "auto" : "smooth" });
          steps.done.focus({ preventScroll: true });
          return;
        }
        st2.textContent = res;
        copyBtn.hidden = false;
      });
      copyBtn.addEventListener("click", async () => {
        const o = orderLoad();
        if (!o) return;
        st2.textContent = (await copyText(orderText(o))) ? "Order details copied. Paste them into your email." : "Could not copy automatically.";
      });

      addEventListener("storage", (e) => {
        if (e.key !== CART_KEY || steps.pay.hidden) return;
        const o = orderLoad();
        if (!o || o.sig !== sig(cartLoad())) {
          show("details");
          st1.textContent = "Your cart changed. Check it and continue again.";
        }
      });

      const o0 = orderLoad();
      const items0 = cartLoad();
      if (o0) {
        prefill(o0.customer);
        if (o0.method && form.elements.pay) form.elements.pay.value = o0.method;
      }
      if (o0 && o0.step === "done" && !items0.length) {
        fillDone(o0);
        show("done");
      } else {
        if (o0 && o0.step === "done") orderStore(null);
        else if (o0 && o0.step === "pay") {
          o0.step = "details";
          orderStore(o0);
        }
        show("details");
      }
    }
  }

  const shotSets = $$(".shots");
  const popLinks = $$("a[data-pop]");
  if ((shotSets.length || popLinks.length) && typeof HTMLDialogElement === "function") {
    const box = el("dialog", "lb");
    box.setAttribute("aria-label", "Photos");
    const img = el("img", "lb__img");
    img.decoding = "async";
    const count = el("p", "lb__n");
    const btn = (cls, label, glyph) => {
      const b = el("button", `lb__btn ${cls}`, glyph);
      b.type = "button";
      b.setAttribute("aria-label", label);
      return b;
    };
    const close = btn("lb__x", "Close", "×");
    const prev = btn("lb__prev", "Previous photo", "←");
    const next = btn("lb__next", "Next photo", "→");
    close.autofocus = true;
    box.append(img, prev, next, close, count);
    d.body.append(box);
    let list = [];
    let at = 0;
    let back = null;
    const show = (i) => {
      at = (i + list.length) % list.length;
      const a = list[at];
      img.src = a.href;
      img.alt = $("img", a)?.alt || a.dataset.alt || "";
      const one = list.length < 2;
      prev.hidden = next.hidden = one;
      count.textContent = one ? a.dataset.cap || "" : `${at + 1} / ${list.length}`;
      count.hidden = !count.textContent;

      if (list.length > 1) [at - 1, at + 1].forEach((k) => (new Image().src = list[(k + list.length) % list.length].href));
    };
    box.addEventListener("close", () => {
      d.documentElement.classList.remove("lb-open");
      back?.focus();
    });
    close.addEventListener("click", () => box.close());
    prev.addEventListener("click", () => show(at - 1));
    next.addEventListener("click", () => show(at + 1));
    box.addEventListener("click", (e) => e.target === box && box.close());
    box.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      show(at + (e.key === "ArrowRight" ? 1 : -1));
    });

    let x0 = null;
    let y0 = 0;
    box.addEventListener(
      "touchstart",
      (e) => {
        x0 = e.touches.length === 1 ? e.touches[0].clientX : null;
        y0 = e.touches.length === 1 ? e.touches[0].clientY : 0;
      },
      { passive: true }
    );
    box.addEventListener(
      "touchend",
      (e) => {
        if (x0 == null || list.length < 2) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - x0;
        const dy = t.clientY - y0;
        x0 = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(at + (dx < 0 ? 1 : -1));
      },
      { passive: true }
    );
    const open = (links, i, from) => {
      list = links;
      back = from;
      show(i);
      box.showModal();
      d.documentElement.classList.add("lb-open");
    };
    const onClick = (links, i, a) => (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault();
      open(links, i, a);
    };
    shotSets.forEach((set) => {
      const links = $$("a.shot", set);
      links.forEach((a, i) => a.addEventListener("click", onClick(links, i, a)));
    });
    popLinks.forEach((a) => a.addEventListener("click", onClick([a], 0, a)));
  }
})();
