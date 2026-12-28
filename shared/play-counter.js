/* ==========================================================================
   AVENGERS: DOOMSDAY — Shared Global Play Counter (Cross-Device & Incognito)
   - Starts every chapter at BASE_PLAYS (26) by default.
   - Uses global zero-auth CORS counter APIs (Abacus primary + CountAPI backup)
     so EVERY visit—even from Incognito/Private tabs or other devices—adds +1!
   - Reusable form for ALL current & future chapters:
       1) On Hub (index.html): add an element with
            data-play-counter="<chapterId>" data-play-base="26"
          containing <strong class="play-count-num">26</strong>.
          Optional total badge anywhere on Hub: data-play-total.
       2) On any Chapter page: set <body data-chapter-id="<chapterId>">
          and include <script defer src="../shared/play-counter.js"></script>.
   ========================================================================== */

(function (global) {
  const CONFIG = {
    NAMESPACE: "dzb1509-avengers-doomsday-series",
    BASE_PLAYS: 26,
    CACHE_PREFIX: "doomsday_play_cache_",
    REQUEST_TIMEOUT_MS: 5500,
  };

  function sanitizeKey(chapterId) {
    const clean = String(chapterId || "unknown")
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "");
    return `chapter_${clean || "default"}`;
  }

  function readCache(chapterId) {
    try {
      const raw = global.localStorage && global.localStorage.getItem(CONFIG.CACHE_PREFIX + chapterId);
      const parsed = Number(raw);
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    } catch (e) {
      return 0;
    }
  }

  function writeCache(chapterId, rawHits) {
    try {
      if (global.localStorage && Number.isFinite(rawHits) && rawHits >= 0) {
        global.localStorage.setItem(CONFIG.CACHE_PREFIX + chapterId, String(Math.floor(rawHits)));
      }
    } catch (e) {}
  }

  async function fetchJsonWithTimeout(url) {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), CONFIG.REQUEST_TIMEOUT_MS) : null;
    try {
      const res = await fetch(url, {
        method: "GET",
        cache: "no-store",
        keepalive: true,
        signal: controller ? controller.signal : undefined,
      });
      if (res.status === 404) {
        return { ok: true, value: 0 };
      }
      if (!res.ok) {
        return { ok: false, status: res.status };
      }
      const data = await res.json();
      const val = Number(data && data.value);
      if (Number.isFinite(val) && val >= 0) {
        return { ok: true, value: val };
      }
      return { ok: false };
    } catch (e) {
      return { ok: false };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  // Primary: abacus.jasoncameron.dev (CORS: *, no auth, works in Incognito)
  // Backup:  countapi.mileshilliard.com (CORS echoed, no auth)
  function buildUrls(chapterId, action) {
    const key = sanitizeKey(chapterId);
    const ns = CONFIG.NAMESPACE;
    const abacusPath = action === "hit" ? "hit" : "get";
    const milesPath = action === "hit" ? "hit" : "get";
    return [
      `https://abacus.jasoncameron.dev/${abacusPath}/${encodeURIComponent(ns)}/${encodeURIComponent(key)}`,
      `https://countapi.mileshilliard.com/api/v1/${milesPath}/${encodeURIComponent(`${ns}_${key}`)}`,
    ];
  }

  async function queryRemote(chapterId, action) {
    if (typeof fetch !== "function") return null;
    const urls = buildUrls(chapterId, action);
    for (const url of urls) {
      const res = await fetchJsonWithTimeout(url);
      if (res && res.ok) return res.value;
    }
    return null;
  }

  async function getCount(chapterId, basePlays = CONFIG.BASE_PLAYS) {
    const base = Number.isFinite(Number(basePlays)) ? Number(basePlays) : CONFIG.BASE_PLAYS;
    const remoteHits = await queryRemote(chapterId, "get");
    if (remoteHits !== null) {
      writeCache(chapterId, remoteHits);
      return base + remoteHits;
    }
    // Offline fallback: base + local cached hits
    return base + readCache(chapterId);
  }

  async function recordPlay(chapterId, basePlays = CONFIG.BASE_PLAYS) {
    const base = Number.isFinite(Number(basePlays)) ? Number(basePlays) : CONFIG.BASE_PLAYS;
    const remoteHits = await queryRemote(chapterId, "hit");
    if (remoteHits !== null) {
      writeCache(chapterId, remoteHits);
      return base + remoteHits;
    }
    // Offline fallback: increment local cache so offline testing still reflects +1
    const nextLocal = readCache(chapterId) + 1;
    writeCache(chapterId, nextLocal);
    return base + nextLocal;
  }

  function formatNumber(n) {
    try {
      return Number(n).toLocaleString("en-US");
    } catch (e) {
      return String(n);
    }
  }

  function animateNumber(el, target) {
    if (!el) return;
    const start = Number(String(el.textContent || "").replace(/[^0-9]/g, "")) || 0;
    if (start === target || typeof requestAnimationFrame !== "function") {
      el.textContent = formatNumber(target);
      return;
    }
    const startTime = performance.now ? performance.now() : Date.now();
    const dur = 420;
    function step(now) {
      const p = Math.min(1, ((now || Date.now()) - startTime) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = formatNumber(Math.round(start + (target - start) * eased));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  async function refreshHub(root = document) {
    if (!root || !root.querySelectorAll) return {};
    const badges = Array.from(root.querySelectorAll("[data-play-counter]"));
    if (badges.length === 0) return {};

    // Paint cached estimates immediately so the UI feels instant
    let initialTotal = 0;
    const jobs = badges.map((badge) => {
      const id = badge.getAttribute("data-play-counter");
      const baseAttr = badge.getAttribute("data-play-base");
      const base = baseAttr !== null && baseAttr !== "" ? Number(baseAttr) : CONFIG.BASE_PLAYS;
      const numEl = badge.querySelector(".play-count-num") || badge;
      const cachedTotal = base + readCache(id);
      numEl.textContent = formatNumber(cachedTotal);
      initialTotal += cachedTotal;
      return { badge, id, base, numEl };
    });

    const totalEls = Array.from(root.querySelectorAll("[data-play-total]"));
    totalEls.forEach((el) => { el.textContent = formatNumber(initialTotal); });

    // Fetch live global counts in parallel for every registered chapter card
    const results = {};
    let liveTotal = 0;
    await Promise.all(
      jobs.map(async ({ badge, id, base, numEl }) => {
        const count = await getCount(id, base);
        results[id] = count;
        liveTotal += count;
        animateNumber(numEl, count);
        badge.classList.add("is-loaded");
      })
    );

    totalEls.forEach((el) => animateNumber(el, liveTotal));
    return results;
  }

  function autoTrackChapter() {
    if (!global.document) return;
    const host =
      (document.body && document.body.getAttribute("data-chapter-id") ? document.body : null) ||
      (document.documentElement && document.documentElement.getAttribute("data-chapter-id")
        ? document.documentElement
        : null);
    if (!host) return;
    const chapterId = host.getAttribute("data-chapter-id");
    if (!chapterId) return;

    // Guard against duplicate execution within the exact same page load
    if (global.__doomsdayPlayCounted === chapterId) return;
    global.__doomsdayPlayCounted = chapterId;

    const baseAttr = host.getAttribute("data-play-base");
    const base = baseAttr !== null && baseAttr !== "" ? Number(baseAttr) : CONFIG.BASE_PLAYS;
    recordPlay(chapterId, base);
  }

  global.DoomsdayPlayCounter = {
    CONFIG,
    sanitizeKey,
    getCount,
    recordPlay,
    refreshHub,
    autoTrackChapter,
  };

  if (global.document) {
    global.document.addEventListener("DOMContentLoaded", () => {
      autoTrackChapter();
      refreshHub(global.document);
    });
    // Refresh live Hub numbers whenever user navigates back from a chapter (even via bfcache!)
    global.addEventListener("pageshow", (e) => {
      if (e && e.persisted) refreshHub(global.document);
    });
  }
})(window);
