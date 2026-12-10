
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
    const nav = $("#nav", hdr);

    const siblings = [$(".skip"), $(".bar"), $("#main"), $(".ftr")].filter(Boolean);
    const menuFocusables = () =>
      [$(".brand", hdr), ...(nav ? $$("a, button", nav) : []), $(".hdr__cta", hdr), btn].filter((el) => el && !el.hidden && !el.disabled);
    const set = (open) => {
      const was = hdr.classList.contains("is-open");
      hdr.classList.toggle("is-open", open);
      root.classList.toggle("menu-open", open);
      btn.setAttribute("aria-expanded", String(open));
      siblings.forEach((el) => {
        if ("inert" in el) el.inert = open;
      });
      if (open && !was) (nav ? $("a", nav) : null)?.focus();
      if (!open && was) btn.focus();
    };
    const close = () => set(false);
    btn.addEventListener("click", () => set(!hdr.classList.contains("is-open")));
    matchMedia("(min-width: 900px)").addEventListener?.("change", close);
    $$(".nav a", hdr).forEach((a) => a.addEventListener("click", close));
    addEventListener("keydown", (e) => {
      if (!hdr.classList.contains("is-open")) return;
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const focusables = menuFocusables();
      if (!focusables.length) return;
      const idx = focusables.indexOf(d.activeElement);
      e.preventDefault();
      if (e.shiftKey) focusables[idx <= 0 ? focusables.length - 1 : idx - 1].focus();
      else focusables[idx < 0 || idx === focusables.length - 1 ? 0 : idx + 1].focus();
    });
  }

  const rv = $$(".rv");

  const tall = innerHeight > 2000 && innerHeight > 1.8 * innerWidth;
  const late = performance.now() > 2800;
  root.classList.add("rv-ready");
  if ("IntersectionObserver" in window && !reduce.matches && !tall && !late) {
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
    const vidLabel = box.dataset.vidLabel || v.getAttribute("aria-label") || "video";
    const showPoster = () => box.dataset.poster && !v.poster && (v.poster = box.dataset.poster);
    const paint = () => {
      const st = v.ended ? "replay" : v.paused ? "play" : "pause";
      const playTxt = { replay: "Replay", play: "Play", pause: "Pause" }[st];
      bPlay.innerHTML = VI[st] + `<span>${playTxt}</span>`;
      bPlay.setAttribute("aria-label", `${playTxt} ${vidLabel}`);
      bSound.innerHTML = (v.muted ? VI.off : VI.on) + `<span>${v.muted ? "Sound off" : "Sound on"}</span>`;

      bSound.setAttribute("aria-label", v.muted ? `Sound off: unmute ${vidLabel}` : `Sound on: mute ${vidLabel}`);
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
      const link = $(".yt__a", box);
      if (!link) return;
      link.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault();
        films.forEach((v) => v.paused || v.muted || v.pause());
        const f = d.createElement("iframe");
        f.src = `https://www.youtube-nocookie.com/embed/${box.dataset.yt}?autoplay=1&rel=0&playsinline=1&enablejsapi=1&hl=en`;
        f.title = box.dataset.ytTitle || "YouTube video";
        f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        f.referrerPolicy = "strict-origin-when-cross-origin";
        f.allowFullscreen = true;
        box.replaceChildren(f);
        yts.push(f);
      });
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
    const heroArt = cv.closest(".hero--art");
    if (heroArt) {

      const CROP_M = [0.5627, 0.14, 0.9375, 1.0];
      const K_RAW = [19,20,22,25,27,28,28,28,28,29,31,37,44,53,62,73,80,85,95,99,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100,100];
      const RAW_LANES = [
        { dir: 1, halo: "255,184,66", rgb: "255,224,150", core: "255,250,232", pts: [7545,1162,17,7487,1214,43,7453,1299,83,7504,1432,100,7576,1528,100,7639,1627,100,7660,1734,100,7599,1865,100,7512,1947,100,7415,2021,100,7315,2091,100,7187,2189,100,7105,2275,100,7042,2376,100,7008,2488,100,7011,2645,100,7045,2761,100,7094,2873,100,7263,3153,100,7445,3422,100,7619,3694,100,7746,3946,100,7868,4246,100,7960,4555,100,7998,4874,100,7970,5196,100,7881,5510,100,7735,5803,100,7569,6033,100,7341,6254,100,7096,6466,100,6838,6667,100,6568,6850,100,6289,7019,100,6002,7173,100,5748,7300,100,5456,7444,100,5160,7575,100,4860,7696,100,4672,7768,100,4521,7825,100,4332,7897,100,4180,7955,85,3991,8028,4,3839,8085,5,3649,8155,19,3497,8212,5,3306,8282,14,3154,8337,11,2963,8406,3,2811,8461,2,2659,8516,1] },
        { dir: 1, halo: "242,150,40", rgb: "248,188,88", core: "255,238,188", pts: [7556,1164,19,7506,1222,48,7488,1313,87,7552,1447,100,7626,1544,100,7685,1645,100,7698,1753,100,7634,1889,100,7550,1976,100,7455,2054,100,7357,2127,100,7235,2233,100,7159,2328,100,7105,2435,100,7082,2552,100,7103,2710,100,7147,2824,100,7205,2932,100,7392,3201,100,7586,3461,100,7766,3736,100,7894,4001,100,8017,4300,100,8104,4608,100,8134,4932,100,8101,5261,100,8006,5573,100,7861,5862,100,7700,6093,100,7484,6336,100,7245,6560,100,6988,6765,100,6716,6950,100,6436,7121,100,6148,7279,100,5891,7408,100,5593,7545,100,5292,7674,100,4989,7798,100,4799,7874,100,4647,7933,100,4455,8002,100,4302,8056,100,4110,8125,83,3956,8180,20,3764,8250,47,3610,8305,38,3417,8373,10,3262,8426,9,3069,8492,36,2914,8544,13,2760,8596,2] },
        { dir: -1, halo: "232,42,24", rgb: "252,78,42", core: "255,182,126", pts: [7569,1168,21,7532,1231,52,7535,1324,91,7618,1456,100,7690,1558,100,7733,1671,100,7728,1787,100,7650,1928,100,7567,2022,100,7480,2112,100,7395,2205,100,7299,2341,100,7251,2454,100,7234,2573,100,7255,2689,100,7326,2834,100,7394,2936,100,7465,3036,100,7667,3300,100,7853,3595,100,8015,3907,100,8134,4171,100,8236,4481,100,8286,4806,100,8273,5138,100,8185,5467,100,8045,5777,100,7862,6055,100,7674,6276,100,7441,6517,100,7197,6755,100,6941,6990,100,6664,7181,100,6372,7331,100,6075,7483,100,5810,7611,100,5503,7746,100,5193,7875,100,4881,8000,100,4685,8077,100,4529,8138,100,4332,8211,98,4174,8269,28,3977,8340,12,3819,8396,6,3621,8467,11,3462,8523,8,3264,8592,4,3106,8648,6,2907,8717,3,2749,8772,1,2591,8826,0] },
        { dir: -1, halo: "212,22,20", rgb: "238,40,32", core: "255,134,98", pts: [7580,1169,23,7551,1236,55,7565,1330,92,7658,1464,100,7727,1569,100,7765,1684,100,7755,1802,100,7676,1949,100,7595,2049,100,7510,2144,100,7428,2242,100,7342,2385,100,7304,2505,100,7298,2629,100,7330,2753,100,7411,2906,100,7484,3013,100,7562,3115,100,7788,3362,100,7997,3633,100,8183,3922,100,8318,4181,100,8398,4519,100,8420,4860,100,8398,5198,100,8311,5533,100,8156,5835,100,7959,6106,100,7774,6344,100,7547,6608,100,7305,6861,100,7043,7082,100,6765,7276,100,6476,7457,100,6179,7627,100,5913,7767,100,5604,7919,100,5292,8063,100,4975,8200,100,4776,8280,100,4615,8337,100,4412,8397,95,4248,8440,23,4045,8498,4,3882,8550,4,3679,8617,4,3517,8670,4,3314,8737,4,3151,8789,4,2947,8854,3,2784,8906,2,2622,8957,0] },
      ];
      const SUB = 5;
      const LEN = 12;
      const heroImg = $(".hero__img img", heroArt);

      const cr = (p0, p1, p2, p3, u) =>
        0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);

      const geom = RAW_LANES.map((ln) => {
        const n0 = ln.pts.length / 3;
        const rx = new Float32Array(n0), ry = new Float32Array(n0), rv = new Float32Array(n0), rk = new Float32Array(n0);
        for (let i = 0; i < n0; i++) {
          rx[i] = ln.pts[i * 3] / 10000;
          ry[i] = ln.pts[i * 3 + 1] / 10000;
          rv[i] = ln.pts[i * 3 + 2] / 100;
          rk[i] = K_RAW[i] / 100;
        }
        const N = (n0 - 1) * SUB + 1;
        const nx = new Float32Array(N), ny = new Float32Array(N), vis = new Float32Array(N), k = new Float32Array(N), z = new Float32Array(N);
        let q = 0;
        for (let i = 0; i < n0 - 1; i++) {
          const i0 = Math.max(0, i - 1), i1 = i, i2 = i + 1, i3 = Math.min(n0 - 1, i + 2);
          for (let s = 0; s < SUB; s++) {
            const u = s / SUB;
            nx[q] = cr(rx[i0], rx[i1], rx[i2], rx[i3], u);
            ny[q] = cr(ry[i0], ry[i1], ry[i2], ry[i3], u);
            vis[q] = rv[i1] + (rv[i2] - rv[i1]) * u;
            k[q] = rk[i1] + (rk[i2] - rk[i1]) * u;
            q++;
          }
        }
        nx[q] = rx[n0 - 1]; ny[q] = ry[n0 - 1]; vis[q] = rv[n0 - 1]; k[q] = rk[n0 - 1];
        let acc = 0;
        for (let i = 1; i < N; i++) {
          const ds = Math.hypot((nx[i] - nx[i - 1]) * 1.792, ny[i] - ny[i - 1]);
          acc += ds / Math.max(0.22, k[i]);
          z[i] = acc;
        }
        const inv = LEN / (acc || 1);
        for (let i = 0; i < N; i++) z[i] *= inv;
        return { N, nx, ny, vis, k, z, x: new Float32Array(N), y: new Float32Array(N) };
      });

      const comets = [

        { li: 0, z0: 0.14, v: 0.92, len: 2.35 },
        { li: 0, z0: 0.64, v: 0.84, len: 2.05 },
        { li: 1, z0: 0.37, v: 0.98, len: 2.55 },
        { li: 1, z0: 0.86, v: 0.80, len: 1.95 },

        { li: 2, z0: 0.24, v: 0.86, len: 2.35 },
        { li: 2, z0: 0.74, v: 0.94, len: 2.00 },
        { li: 3, z0: 0.05, v: 0.78, len: 2.65 },
        { li: 3, z0: 0.54, v: 0.90, len: 2.20 },
      ];

      let W = 0, H = 0, dpr = 1, pxScale = 1, ready = false;
      let raf = 0, seen = true, last = 0, clock = 0;

      function parseObjPos(el) {
        const s = (el ? getComputedStyle(el).objectPosition : "72% 50%").trim().split(/\s+/);
        const toFrac = (tok, fb) => (tok && tok.endsWith("%") ? parseFloat(tok) / 100 : fb);
        return [toFrac(s[0], 0.72), toFrac(s[1], 0.5)];
      }

      function build() {
        W = cv.clientWidth;
        H = cv.clientHeight;
        if (!W || !H) return;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        cv.width = Math.round(W * dpr);
        cv.height = Math.round(H * dpr);
        const nw = heroImg && heroImg.naturalWidth ? heroImg.naturalWidth : 3840;
        const nh = heroImg && heroImg.naturalHeight ? heroImg.naturalHeight : 2143;
        const isMob = nw < nh;
        const [ox, oy] = parseObjPos(heroImg);
        const sc = Math.max(W / nw, H / nh);
        const rw = nw * sc, rh = nh * sc;
        const offX = (W - rw) * ox, offY = (H - rh) * oy;
        pxScale = Math.max(0.55, Math.min(1.55, rw / (isMob ? 740 : 1720)));
        const [cx0, cy0, cx1, cy1] = CROP_M;
        const cw = cx1 - cx0, ch = cy1 - cy0;
        for (const G of geom) {
          for (let i = 0; i < G.N; i++) {
            const u = isMob ? (G.nx[i] - cx0) / cw : G.nx[i];
            const v = isMob ? (G.ny[i] - cy0) / ch : G.ny[i];
            G.x[i] = offX + u * rw;
            G.y[i] = offY + v * rh;
          }
        }
        ready = true;
      }

      function zToIdx(G, zVal) {
        if (zVal <= 0) return 0;
        if (zVal >= LEN) return G.N - 1;
        let lo = 0, hi = G.N - 1;
        while (lo + 1 < hi) {
          const mid = (lo + hi) >> 1;
          if (G.z[mid] <= zVal) lo = mid;
          else hi = mid;
        }
        const span = G.z[hi] - G.z[lo];
        return lo + (span > 1e-6 ? (zVal - G.z[lo]) / span : 0);
      }

      function samplePt(G, f) {
        const i0 = Math.max(0, Math.min(G.N - 1, Math.floor(f)));
        const i1 = Math.min(G.N - 1, i0 + 1);
        const t = f - i0;
        return [
          G.x[i0] + (G.x[i1] - G.x[i0]) * t,
          G.y[i0] + (G.y[i1] - G.y[i0]) * t,
          G.k[i0] + (G.k[i1] - G.k[i0]) * t,
          G.vis[i0] + (G.vis[i1] - G.vis[i0]) * t,
        ];
      }

      function seg(G, a, b) {
        a = Math.max(0, a);
        b = Math.min(G.N - 1, b);
        if (b - a < 0.01) return false;
        const i0 = Math.floor(a), i1 = Math.floor(b);
        const n0 = Math.min(i0 + 1, G.N - 1), n1 = Math.min(i1 + 1, G.N - 1);
        ctx.moveTo(G.x[i0] + (G.x[n0] - G.x[i0]) * (a - i0), G.y[i0] + (G.y[n0] - G.y[i0]) * (a - i0));
        for (let i = i0 + 1; i <= i1; i++) ctx.lineTo(G.x[i], G.y[i]);
        ctx.lineTo(G.x[i1] + (G.x[n1] - G.x[i1]) * (b - i1), G.y[i1] + (G.y[n1] - G.y[i1]) * (b - i1));
        return true;
      }

      function draw(t) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        ctx.globalCompositeOperation = "lighter";
        ctx.lineCap = "butt";
        ctx.lineJoin = "round";
        const M = 22;
        for (const c of comets) {
          const ln = RAW_LANES[c.li], G = geom[c.li];
          const span = LEN + c.len;
          const u = (((c.z0 * span + c.v * t) % span) + span) % span;

          const head = ln.dir > 0 ? u : LEN - u;
          const tail = ln.dir > 0 ? u - c.len : head + c.len;
          for (let m = 0; m < M; m++) {
            const za = tail + (head - tail) * (m / M);
            const zb = tail + (head - tail) * ((m + 1) / M);
            const zLo = Math.min(za, zb), zHi = Math.max(za, zb);
            if (zHi <= 0 || zLo >= LEN) continue;
            const ia = zToIdx(G, zLo), ib = zToIdx(G, zHi);
            const mid = Math.max(0, Math.min(G.N - 1, Math.round((ia + ib) * 0.5)));
            const v = G.vis[mid];
            if (v < 0.02) continue;
            const k = G.k[mid];
            const frac = (m + 0.5) / M;
            const taper = 0.28 + 0.72 * Math.sqrt(frac);
            const a = Math.pow(frac, 1.9) * (0.35 + 0.65 * k) * v;
            ctx.beginPath();
            if (!seg(G, ia, ib)) continue;

            ctx.strokeStyle = `rgba(${ln.halo},${(a * 0.20).toFixed(3)})`;
            ctx.lineWidth = (5.5 + 11.5 * k) * taper * pxScale;
            ctx.stroke();

            ctx.strokeStyle = `rgba(${ln.rgb},${(a * 0.54).toFixed(3)})`;
            ctx.lineWidth = (1.8 + 3.6 * k) * taper * pxScale;
            ctx.stroke();

            if (frac > 0.3) {
              const ac = Math.pow((frac - 0.3) / 0.7, 1.4) * (0.4 + 0.6 * k) * v;
              ctx.strokeStyle = `rgba(${ln.core},${(ac * 0.92).toFixed(3)})`;
              ctx.lineWidth = (0.8 + 1.6 * k) * taper * pxScale;
              ctx.stroke();
            }
          }

          if (head > 0 && head < LEN) {
            const [hx, hy, hk, hv] = samplePt(G, zToIdx(G, head));
            if (hv > 0.04) {
              const rad = (6.5 + 13 * hk) * pxScale;
              const grd = ctx.createRadialGradient(hx, hy, 0, hx, hy, rad);
              grd.addColorStop(0, `rgba(${ln.core},${(0.88 * hv).toFixed(3)})`);
              grd.addColorStop(0.26, `rgba(${ln.rgb},${(0.42 * hv).toFixed(3)})`);
              grd.addColorStop(0.6, `rgba(${ln.halo},${(0.14 * hv).toFixed(3)})`);
              grd.addColorStop(1, `rgba(${ln.halo},0)`);
              ctx.fillStyle = grd;
              ctx.beginPath();
              ctx.arc(hx, hy, rad, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      function frame(now) {
        raf = 0;
        if (!seen || d.hidden || reduce.matches) return;
        clock += Math.min(64, now - (last || now)) / 1000;
        last = now;
        draw(clock);
        raf = requestAnimationFrame(frame);
      }
      function start() {
        if (!ready) return;
        if (reduce.matches) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, W, H);
          return;
        }
        last = 0;
        if (!raf) raf = requestAnimationFrame(frame);
      }
      const rebuild = () => {
        build();
        if (ready && (reduce.matches || seen)) start();
      };
      if (heroImg) heroImg.addEventListener("load", rebuild);
      if ("ResizeObserver" in window) new ResizeObserver(rebuild).observe(cv.parentElement || cv);
      else addEventListener("resize", rebuild);
      if ("IntersectionObserver" in window) {
        new IntersectionObserver((es) => {
          seen = es[0].isIntersecting;
          if (seen && ready) start();
        }).observe(heroArt);
      }
      d.addEventListener("visibilitychange", () => !d.hidden && ready && start());
      reduce.addEventListener?.("change", () => ready && start());
      rebuild();
    } else {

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
  }

  const dataEl = $("#shop-data");
  const data = dataEl ? JSON.parse(dataEl.textContent) : null;

  const SRC_KEY = "euc-parts-src";
  function captureSource() {
    const now = Date.now();
    const cut = (s, n = 80) => String(s || "").trim().slice(0, n);
    let stored = null;
    try {
      stored = JSON.parse(sessionStorage.getItem(SRC_KEY) || "null");
    } catch {}
    if (!stored || !stored.first) stored = null;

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
      sessionStorage.setItem(SRC_KEY, JSON.stringify(stored));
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

  async function postWeb3Forms(payload) {
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    const tm = ctrl ? setTimeout(() => ctrl.abort(), 15000) : 0;
    try {
      const r = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        ...(ctrl ? { signal: ctrl.signal } : {}),
      });
      const j = await r.json().catch(() => ({}));
      return { ok: r.ok && j.success, message: j.message || "" };
    } finally {
      clearTimeout(tm);
    }
  }

  async function copyText(text) {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {}
    }
    const ta = d.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;left:-9999px;top:0;font-size:16px";
    d.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      ta.setSelectionRange(0, text.length);
    } catch {}
    let ok = false;
    try {
      ok = d.execCommand("copy");
    } catch {}
    ta.remove();
    return ok;
  }
  $$("[data-waitlist]").forEach((form) => {
    if (!data) return;
    const part = form.elements.part, variant = form.elements.variant;
    const vWrap = $("[data-variant-wrap]", form);
    const submitBtn = $('button[type="submit"]', form);
    const copyBtn = $("[data-copy]", form), status = $("[data-status]", form);
    form.noValidate = true;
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

    let sending = false;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (sending) return;
      for (const k of ["name", "email"]) {
        const fld = form.elements[k];
        if (fld && typeof fld.value === "string") {
          const t = fld.value.trim();
          if (t !== fld.value) fld.value = t;
        }
      }
      if (!valid()) return;
      const req = compose();
      if (!data.ordersKey) {
        status.textContent = `Waitlist requests can't be sent from this page yet. ${Reach} or copy your request below.`;
        copyBtn.hidden = false;
        return;
      }
      sending = true;
      submitBtn.disabled = true;
      status.textContent = "Joining waitlist…";
      copyBtn.hidden = true;
      let joined = false;
      try {
        const res = await postWeb3Forms({
          access_key: data.ordersKey,
          subject: req.subject,
          from_name: data.brand,
          replyto: req.email,
          botcheck: Boolean(form.elements.botcheck?.checked),
          part: req.p.name,
          name: req.name,
          email: req.email,
          source: req.source,
          message: req.body,
        });
        if (res.ok) {
          status.textContent = `You're on the waitlist for ${req.p.name}. An email will go to ${req.email} when it's ready.`;
          form.elements.notes.value = "";
          joined = true;
          return;
        }
        status.textContent = `The request did not go through${res.message ? ` (${res.message})` : ""}. Try again, or ${reach}.`;
        copyBtn.hidden = false;
      } catch {
        status.textContent = `No connection. Try again, or ${reach}.`;
        copyBtn.hidden = false;
      } finally {
        sending = false;

        submitBtn.disabled = joined;
      }
    });
    form.addEventListener("input", () => { if (!sending) submitBtn.disabled = false; });
    form.addEventListener("change", () => { if (!sending) submitBtn.disabled = false; });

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

  let memCart = null;
  function cartLoad() {
    let raw = null;
    try {
      const s = localStorage.getItem(CART_KEY);
      if (s !== null) raw = JSON.parse(s);
    } catch {}
    if (raw === null) raw = memCart || [];
    const out = [];
    for (const it of Array.isArray(raw) ? raw : []) {
      const p = partBy(it && it.slug);
      if (!sellable(p)) continue;
      const variant = p.variants.includes(it.variant) ? it.variant : p.variants[0] || "";
      const same = out.find((x) => x.slug === p.slug && x.variant === variant);
      if (same) same.qty = clampQty(same.qty + clampQty(it.qty));
      else out.push({ slug: p.slug, variant, qty: clampQty(it.qty) });
    }
    memCart = out.map((x) => ({ ...x }));
    return out;
  }
  function cartStore(items) {
    memCart = items.map((x) => ({ ...x }));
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
  let shipState = { zone: "US", country: "US", countryName: "United States", perItem: 0 };
  function paintSummary(items) {
    if (!cartEl) return;
    const sumEl = $("[data-cart-sum]", cartEl);
    const partsEl = $("[data-cart-parts]", cartEl);
    const shipEl = $("[data-cart-ship]", cartEl);
    const totRow = $("[data-cart-total-row]", cartEl);
    const totEl = $("[data-cart-total]", cartEl);
    const qty = cartCount(items);
    const shipFee = shipState.perItem * qty;
    const hasShip = shipFee > 0;
    if (partsEl) partsEl.textContent = cartTotal(items);
    if (shipEl) {
      if (!hasShip) shipEl.textContent = "Free shipping in the US";
      else {
        const area = shipState.zone === "CA" ? "Canada" : "Europe";
        shipEl.textContent = qty > 1 ? `${money(shipFee)} (${area}, ${qty} × $${shipState.perItem})` : `${money(shipFee)} (${area})`;
      }
    }
    if (sumEl) sumEl.classList.toggle("has-ship", hasShip);
    if (totRow) totRow.hidden = !hasShip;
    if (totEl) {
      if (items.some((x) => partBy(x.slug).price == null)) totEl.textContent = "On request";
      else {
        const sub = items.reduce((s, x) => s + partBy(x.slug).price * x.qty, 0);
        totEl.textContent = hasShip ? `${money(sub + shipFee)} USD` : money(sub);
      }
    }
  }
  function paintCart(items) {
    if (!cartEl) return;
    const base = cartEl.dataset.root || "";
    $("[data-cart-list]", cartEl).replaceChildren(...items.map((x, i) => cartLine(items, x, i, base)));
    cartEl.classList.toggle("is-locked", cartLocked);
    if (cartLocked) $$("[data-cart-list] button, [data-cart-list] input, [data-cart-list] select", cartEl).forEach((e) => (e.disabled = true));
    const empty = !items.length;
    $("[data-cart-empty]", cartEl).hidden = !empty;
    $("[data-cart-sum]", cartEl).hidden = empty;
    paintSummary(items);
    cartEl.classList.add("is-painted");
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
      autocomplete: "off",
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
      paintSummary(items);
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
        t = setTimeout(() => {
          b.textContent = label;
          b.style.minWidth = "";
        }, 1600);
      });
    });

    const co = $("[data-co]");
    if (co && cartEl) {
      const ORDER_KEY = "euc-parts-order";
      const PAY_TTL = 30 * 60 * 1000;
      const DONE_TTL = 24 * 60 * 60 * 1000;

      const KEEP_TTL = 7 * 24 * 60 * 60 * 1000;
      const steps = { details: $('[data-co-step="details"]', co), pay: $('[data-co-step="pay"]', co), done: $('[data-co-step="done"]', co) };
      const form = steps.details;
      form.noValidate = true;
      const st1 =$("[data-co-status]", steps.details), st2 = $("[data-co-status]", steps.pay);
      const copyBtn = $("[data-co-copy]", steps.pay);
      const backBtn = $("[data-co-back]", steps.pay);
      const findPayRadio = (val) => $$('input[name="pay"]', form).find((r) => r.value === val) || null;
      const hasPayMethod = (m) => Boolean(m && data.payTo && Object.prototype.hasOwnProperty.call(data.payTo, m));
      const payInfo = (m) => (hasPayMethod(m) ? data.payTo[m] : {});
      const validOrder = (o) =>
        Boolean(
          o &&
            typeof o === "object" &&
            !Array.isArray(o) &&
            typeof o.id === "string" &&
            o.id &&
            o.customer &&
            typeof o.customer === "object" &&
            !Array.isArray(o.customer) &&
            typeof o.customer.email === "string" &&
            Array.isArray(o.items) &&
            o.items.every((x) => x && typeof x === "object" && typeof x.name === "string" && Number.isFinite(x.price) && Number.isFinite(x.qty)) &&
            (!o.method || hasPayMethod(o.method))
        );
      let memOrder = null;
      const orderLoad = () => {
        if (validOrder(memOrder)) return memOrder;
        try {
          const o = JSON.parse(localStorage.getItem(ORDER_KEY) || "null");
          if (validOrder(o)) {
            memOrder = o;
            return o;
          }
        } catch {}
        return null;
      };
      const orderStore = (o) => {
        memOrder = validOrder(o) ? o : null;
        try {
          if (memOrder) localStorage.setItem(ORDER_KEY, JSON.stringify(memOrder));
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
        const to = payInfo(o.method);
        const amt = o.zone && o.zone !== "US" ? `${o.totalText} USD` : o.totalText;
        const line = `Send ${amt}${via ? ` with ${o.method}` : ""} to ${to.handle || to.name || "—"}.`;
        return to.handle && to.name ? `${line} The recipient's name is ${to.name}.` : line;
      };
      const show = (step) => {
        for (const [k, node] of Object.entries(steps)) node.hidden = k !== step;
        cartLocked = step !== "details";
        cartEl.closest(".order")?.classList.toggle("is-done", step === "done");
        cartPaint();
      };
      const countrySel = form.elements.country;
      const phoneWrap = $("[data-co-phone-wrap]", form);
      const stUsWrap = $("[data-co-state-us]", form);
      const stCaWrap = $("[data-co-state-ca]", form);
      const stEuWrap = $("[data-co-state-eu]", form);
      const zipLabel = $("[data-co-zip-label]", form);
      const zipInput = form.elements.zip;
      const intlNote = $("[data-co-intl-note]", form);
      const uninsuredNote = $("[data-co-uninsured]", form);
      const UNINSURED_EU = new Set(["BG", "HR", "RS", "UA"]);
      const shipRates = { ca: data.shipping?.ca ?? 15, eu: data.shipping?.eu ?? 25 };
      let payPicked = false;
      $$('input[name="pay"]', form).forEach((r) => r.addEventListener("change", () => (payPicked = r.value !== "Zelle")));

      function syncCountry(keepPay) {
        const code = countrySel ? countrySel.value || "US" : "US";
        const zone = code === "US" ? "US" : code === "CA" ? "CA" : "EU";
        const opt = countrySel?.selectedOptions?.[0];
        const countryName =
          zone === "US" ? "United States" : zone === "CA" ? "Canada" : (opt ? opt.textContent.trim() : code);
        shipState = { zone, country: code, countryName, perItem: zone === "US" ? 0 : zone === "CA" ? shipRates.ca : shipRates.eu };

        if (stUsWrap) {
          stUsWrap.hidden = zone !== "US";
          form.elements.state.disabled = zone !== "US";
          form.elements.state.required = zone === "US";
        }
        if (stCaWrap) {
          stCaWrap.hidden = zone !== "CA";
          form.elements.province.disabled = zone !== "CA";
          form.elements.province.required = zone === "CA";
        }
        if (stEuWrap) {
          stEuWrap.hidden = zone !== "EU";
          form.elements.region.disabled = zone !== "EU";
        }
        if (phoneWrap) {
          phoneWrap.hidden = zone === "US";
          form.elements.phone.disabled = zone === "US";
          form.elements.phone.required = zone !== "US";
        }
        if (zipLabel && zipInput) {
          if (zone === "US") {
            zipLabel.textContent = "ZIP";
            zipInput.inputMode = "numeric";
            zipInput.setAttribute("pattern", "\\d{5}(-\\d{4})?");
            zipInput.title = "Enter a 5-digit US ZIP code, for example 60601";
            zipInput.maxLength = 10;
          } else {
            zipLabel.textContent = "Postal code";
            zipInput.inputMode = "text";
            zipInput.removeAttribute("pattern");
            zipInput.title = "Enter your postal code";
            zipInput.maxLength = 16;
          }
        }

        const zelleOpt = $('[data-pay-opt="Zelle"]', form);
        const paypalRadio = $('input[name="pay"][value="PayPal"]', form);
        if (zelleOpt) {
          const zelleIn = $("input", zelleOpt);
          zelleOpt.hidden = zone !== "US";
          if (zelleIn) zelleIn.disabled = zone !== "US";
          if (zone !== "US" && zelleIn?.checked && paypalRadio) paypalRadio.checked = true;
          else if (zone === "US" && zelleIn && (!payPicked || !keepPay)) zelleIn.checked = true;
        }
        if (intlNote) {
          if (zone === "CA") {
            intlNote.textContent = `PayPal or USDT. Shipping is +$${shipRates.ca} per item. Any import duties or taxes are paid by the buyer on delivery.`;
            intlNote.hidden = false;
          } else if (zone === "EU") {
            intlNote.textContent = `PayPal or USDT. Shipping is +$${shipRates.eu} per item. Any import VAT or customs duties are paid by the buyer on delivery.`;
            intlNote.hidden = false;
          } else {
            intlNote.textContent = "";
            intlNote.hidden = true;
          }
        }
        if (uninsuredNote) {
          if (UNINSURED_EU.has(code)) {
            uninsuredNote.textContent = `Note: shipments to ${countryName} are not covered by shipping insurance.`;
            uninsuredNote.hidden = false;
          } else {
            uninsuredNote.textContent = "";
            uninsuredNote.hidden = true;
          }
        }
        paintSummary(cartLoad());
      }
      if (countrySel) countrySel.addEventListener("change", () => syncCountry(true));

      const usdtNets = () => data.payTo?.USDT?.networks || [];
      const usdtNet = (id) => {
        const nets = usdtNets();
        return nets.find((n) => n.id === id) || nets[0] || null;
      };
      const orderText = (o) => {
        const c = o.customer;
        const zone = o.zone || "US";
        const isIntl = zone !== "US";
        const isUsdt = o.method === "USDT";
        const net = isUsdt ? usdtNet(o.network) : null;
        const lines = [`ORDER ${o.id}: the buyer says the payment is sent. Check it before shipping.`, ""];
        o.items.forEach((x, i) => lines.push(`${i + 1}. ${x.name}${x.variant ? ` (${x.variant})` : ""}: ${x.qty} × ${money(x.price)}`));
        if (isIntl) {
          const area = zone === "CA" ? "Canada" : `Europe — ${c.countryName || c.country}`;
          lines.push(
            `Parts: ${money(o.subtotal ?? o.total)}`,
            `Shipping: ${money(o.shipping || 0)} (${area}, $${o.shipPerItem || 0}/item${UNINSURED_EU.has(c.country) ? ", uninsured destination" : ""})`,
            `Total: ${o.totalText} USD${isUsdt ? ` (${o.total} USDT)` : ""}`
          );
        } else {
          lines.push(`Total: ${o.totalText}${isUsdt ? ` (${o.total} USDT)` : ""}, free shipping in the US`);
        }
        lines.push(`Payment: ${isUsdt && net ? `USDT — ${net.label}` : o.method}`, "", `Name: ${c.name}`, `Email: ${c.email}`);
        if (c.phone) lines.push(`Phone: ${c.phone}`);
        lines.push("Ship to:", `  ${c.addr1}`);
        if (c.addr2) lines.push(`  ${c.addr2}`);
        const regionPart = c.state || c.province || c.region || "";
        const cityLine = regionPart ? `${c.city}, ${regionPart} ${c.zip}` : `${c.city}, ${c.zip}`;
        lines.push(`  ${cityLine}`);
        if (c.countryName && zone !== "US") lines.push(`  ${c.countryName}`);
        if (c.notes) lines.push("", `Notes: ${c.notes}`);
        if (o.source) lines.push("", `Source: ${o.source}`);
        return lines.join("\n");
      };
      const copyRow = (label, value, copy, cls) => {
        const row = el("div");
        const dd = el("dd");
        dd.append(el("span", cls || null, value));
        const copyVal = typeof copy === "string" ? copy : copy ? value : "";
        if (copyVal && value && value !== "—") {
          const b = el("button", "pay__copy", "Copy");
          b.type = "button";
          b.setAttribute("aria-label", `Copy ${label.toLowerCase()}`);
          let tm = 0;
          b.addEventListener("click", async () => {
            b.textContent = (await copyText(copyVal)) ? "Copied" : "Copy by hand";
            clearTimeout(tm);
            tm = setTimeout(() => (b.textContent = "Copy"), 1800);
          });
          dd.append(b);
        }
        row.append(el("dt", null, label), dd);
        return row;
      };
      const netsBox = $("[data-co-nets]", steps.pay);
      const fillPay = (o) => {
        const to = payInfo(o.method);
        const isIntl = o.zone && o.zone !== "US";
        const isUsdt = o.method === "USDT";
        $$("[data-co-order]", co).forEach((e) => (e.textContent = o.id));
        const radio = findPayRadio(o.method);
        if (radio && !radio.disabled) radio.checked = true;
        const dutyNote =
          o.zone === "CA"
            ? "Any import duties or taxes are paid by the buyer on delivery."
            : o.zone === "EU"
              ? "Any import VAT or customs duties are paid by the buyer on delivery."
              : "";
        const uninsuredStepNote = UNINSURED_EU.has(o.customer?.country)
          ? `Shipments to ${o.customer.countryName || o.customer.country} are not covered by shipping insurance.`
          : "";
        if (isUsdt) {
          const nets = usdtNets();
          const net = usdtNet(o.network);
          if (net && o.network !== net.id) {
            o.network = net.id;
            orderStore(o);
          }
          if (netsBox) {
            netsBox.hidden = nets.length < 2;
            netsBox.replaceChildren(
              ...nets.map((n) => {
                const b = el("button", "pay__net", n.label);
                b.type = "button";
                b.setAttribute("aria-pressed", String(n.id === net?.id));
                b.addEventListener("click", () => {
                  if (o.network === n.id) return;
                  o.network = n.id;
                  orderStore(o);
                  fillPay(o);
                });
                return b;
              })
            );
          }
          const list = [
            `Send ${o.total} USDT on ${net ? net.label : "the selected network"}. Make sure the full ${o.total} USDT arrives after your wallet or exchange withdrawal fee.`,
            {
              must: `Send strictly USDT on the ${net ? net.label : "selected"} network only. Sending another token or using the wrong network will result in permanent loss of funds.`,
            },
            ...(dutyNote ? [dutyNote] : []),
            ...(uninsuredStepNote ? [uninsuredStepNote] : []),
            "Come back here and press the button below.",
          ];
          $("[data-co-steps]", steps.pay).replaceChildren(...list.map((t) => (t.must ? el("li", "pay__must", t.must) : el("li", null, t))));
          $("[data-co-to]", steps.pay).replaceChildren(
            ...[
              copyRow("Amount", `${o.total} USDT`, String(o.total)),
              net && copyRow("Network", net.label, false),
              net?.address && copyRow("Address", net.address, net.address, "pay__addr"),
            ].filter(Boolean)
          );
          $$("[data-co-howto]", steps.pay).forEach((e) => (e.hidden = e.dataset.coHowto !== "USDT"));
          $$("[data-usdt-qr]", steps.pay).forEach((e) => (e.hidden = e.dataset.usdtQr !== net?.id));
          st2.textContent = "";
          copyBtn.hidden = true;
          return;
        }
        if (netsBox) netsBox.hidden = true;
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
                  {
                    must: isIntl
                      ? "Send it strictly in USD as For friends and family, with no comments."
                      : "Send it strictly as For friends and family, with no comments.",
                  },
                  "If it comes as For goods and services, PayPal takes a fee from the total. In that case the payment will be canceled and refunded.",
                  ...(dutyNote ? [dutyNote] : []),
                  ...(uninsuredStepNote ? [uninsuredStepNote] : []),
                  "Come back here and press the button below.",
                ]
              : [sendLine(o, true), "No comments with the payment.", "Come back here and press the button below."];
        $("[data-co-steps]", steps.pay).replaceChildren(...list.map((t) => (t.must ? el("li", "pay__must", t.must) : el("li", null, t))));
        $("[data-co-to]", steps.pay).replaceChildren(
          ...[
            copyRow(isIntl ? "Amount USD" : "Amount", o.totalText, String(o.total)),
            to.name && copyRow("Recipient", to.name, false),
            to.handle && copyRow(o.method, to.handle, true),
          ].filter(Boolean)
        );
        $$("[data-co-howto]", steps.pay).forEach((e) => (e.hidden = e.dataset.coHowto !== o.method));
        st2.textContent = "";
        copyBtn.hidden = true;
      };
      const fillDone = (o) => {
        const isIntl = o.zone && o.zone !== "US";
        const isUsdt = o.method === "USDT";
        const net = isUsdt ? usdtNet(o.network) : null;
        $$("[data-co-order]", co).forEach((e) => (e.textContent = o.id));
        $("[data-co-email]", steps.done).textContent = o.customer.email;
        const shipRow = isIntl ? [el("li", null, `Shipping (${o.customer.countryName || o.zone}): ${money(o.shipping || 0)}`)] : [];
        const totalLine = isUsdt
          ? `${o.total} USDT · ${net ? net.label : "USDT"}${isIntl ? "" : ", free shipping in the US"}`
          : isIntl
            ? `${o.totalText} USD with ${o.method}`
            : `${o.totalText} with ${o.method}, free shipping in the US`;
        $("[data-co-list]", steps.done).replaceChildren(
          ...o.items.map((x) => el("li", null, `${x.name}${x.variant ? ` (${x.variant})` : ""} × ${x.qty}`)),
          ...shipRow,
          el("li", "done__total", totalLine)
        );
      };
      const prefill = (c) => {
        if (!c) return;
        if (c.country && countrySel) countrySel.value = c.country;
        syncCountry(true);
        for (const [k, v] of Object.entries(c)) {
          if (k === "country" || k === "countryName") continue;
          const f = form.elements[k];
          if (f && !f.disabled && !f.value && v) f.value = v;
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
          const res = await postWeb3Forms({
            access_key: data.ordersKey,
            subject: `New order ${o.id}`,
            from_name: data.brand,
            replyto: o.customer.email,
            botcheck: Boolean(form.elements.botcheck?.checked),
            order: o.id,
            source: o.source || "",
            message: orderText(o),
          });
          if (res.ok) return true;
          return `The order did not go through${res.message ? ` (${res.message})` : ""}. Try again, or ${reach} with your order number ${o.id}.`;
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
        for (const k of ["name", "email", "phone", "addr1", "addr2", "city", "region", "zip"]) {
          const fld = form.elements[k];
          if (fld && !fld.disabled && typeof fld.value === "string") {
            const t = fld.value.trim();
            if (t !== fld.value) fld.value = t;
          }
        }
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
        const f = new FormData(form);
        const v = (k) => String(f.get(k) || "").trim();
        const subtotal = items.reduce((s, x) => s + partBy(x.slug).price * x.qty, 0);
        const qty = cartCount(items);
        const shipFee = shipState.perItem * qty;
        const total = subtotal + shipFee;
        const rawMethod = v("pay");
        const method = shipState.zone === "US" || rawMethod !== "Zelle" ? rawMethod : "PayPal";
        const prev = orderLoad();
        const defaultNet = method === "USDT" ? (usdtNet(prev?.network)?.id || "") : "";
        const o = {
          id: prev && prev.step !== "done" ? prev.id : newId(),
          step: "pay",
          created: new Date().toISOString(),
          items: items.map((x) => ({ ...x, name: partBy(x.slug).name, price: partBy(x.slug).price })),
          sig: sig(items),
          zone: shipState.zone,
          subtotal,
          shipPerItem: shipState.perItem,
          shipping: shipFee,
          total,
          totalText: money(total),
          method,
          network: defaultNet,
          source: attrSummary(),
          customer: {
            name: v("name"),
            email: v("email"),
            country: shipState.country,
            countryName: shipState.countryName,
            phone: v("phone"),
            addr1: v("addr1"),
            addr2: v("addr2"),
            city: v("city"),
            state: v("state"),
            province: v("province"),
            region: v("region"),
            zip: v("zip"),
            notes: v("notes"),
          },
        };
        orderStore(o);
        fillPay(o);
        show("pay");
        steps.pay.scrollIntoView({ block: "start", behavior: reduce.matches ? "auto" : "smooth" });

        steps.pay.focus({ preventScroll: true });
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
        const netBtns = $$(".pay__net", steps.pay);
        btn.disabled = true;
        if (backBtn) backBtn.disabled = true;
        netBtns.forEach((b) => (b.disabled = true));
        st2.textContent = "Sending your order…";
        const res = await sendOrder(o);
        btn.disabled = false;
        if (backBtn) backBtn.disabled = false;
        netBtns.forEach((b) => (b.disabled = false));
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
          if (o) {
            o.step = "details";
            orderStore(o);
          }
          show("details");
          st1.textContent = "Your cart changed. Check it and continue again.";
        }
      });

      let o0 = orderLoad();
      const items0 = cartLoad();
      const nowMs = Date.now();
      const orderTs = o0 ? Date.parse(o0.sent || o0.created || "") || 0 : 0;
      if (o0 && o0.step === "done" && (items0.length || !orderTs || nowMs - orderTs > DONE_TTL)) {
        orderStore(null);
        o0 = null;
      }
      if (o0 && o0.step !== "done" && (!orderTs || nowMs - orderTs > KEEP_TTL)) {
        orderStore(null);
        o0 = null;
      }
      if (o0 && o0.step !== "done") {
        prefill(o0.customer);
        const r = o0.method && findPayRadio(o0.method);
        if (r && !r.disabled) {
          r.checked = true;
          payPicked = r.value !== "Zelle";
        }
      } else {
        syncCountry(false);
      }
      const activePay =
        o0 &&
        o0.step === "pay" &&
        items0.length > 0 &&
        o0.sig === sig(items0) &&
        orderTs > 0 &&
        nowMs - orderTs <= PAY_TTL;
      if (o0 && o0.step === "done" && !items0.length) {
        fillDone(o0);
        show("done");
      } else if (activePay) {
        fillPay(o0);
        show("pay");
      } else {
        if (o0 && o0.step === "pay") {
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

    const unlock = () => d.documentElement.classList.remove("lb-open");
    const shut = () => {
      unlock();
      if (box.open) box.close();
    };
    box.addEventListener("close", () => {
      unlock();
      back?.focus();
    });
    box.addEventListener("cancel", unlock);

    box.addEventListener("keydown", (e) => e.key === "Escape" && setTimeout(() => !box.open && unlock(), 0));
    close.addEventListener("click", shut);
    prev.addEventListener("click", () => show(at - 1));
    next.addEventListener("click", () => show(at + 1));
    box.addEventListener("click", (e) => e.target === box && shut());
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
    const open = (links, i, from, label = "Photos") => {
      list = links;
      back = from;
      box.setAttribute("aria-label", label);
      show(i);
      box.showModal();
      d.documentElement.classList.add("lb-open");
    };
    const onClick = (links, i, a, label) => (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault();
      open(links, i, a, label);
    };
    shotSets.forEach((set) => {
      const links = $$("a.shot", set);
      links.forEach((a, i) => a.addEventListener("click", onClick(links, i, a, "Photos")));
    });
    popLinks.forEach((a) => a.addEventListener("click", onClick([a], 0, a, "Detail diagram")));
  }
})();
