/* ---------- Service worker ---------- */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(err => console.warn("SW failed", err));
  });
}

/* ---------- Supabase (REST، بدون کتابخانه) ---------- */
(function () {
  const cfg = window.MOGHZ_CONFIG || {};
  const ok = () => cfg.SUPABASE_URL && !cfg.SUPABASE_URL.includes("YOUR-PROJECT");
  const QKEY = "moghz_queue";
  const safe = (fn, d) => { try { return fn(); } catch (e) { return d; } };

  function deviceId() {
    let id = safe(() => localStorage.getItem("moghz_device"));
    if (!id) {
      id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));
      safe(() => localStorage.setItem("moghz_device", id));
    }
    return id;
  }

  async function send(rows) {
    const res = await fetch(`${cfg.SUPABASE_URL}/rest/v1/${cfg.TABLE || "results"}`, {
      method: "POST",
      headers: Object.assign({
        "Content-Type": "application/json",
        apikey: cfg.SUPABASE_ANON_KEY,
        Prefer: "return=minimal"
      }, cfg.SUPABASE_ANON_KEY.startsWith("sb_") ? {} : { Authorization: `Bearer ${cfg.SUPABASE_ANON_KEY}` }),
      body: JSON.stringify(rows)
    });
    if (!res.ok) throw new Error("Supabase " + res.status);
  }

  async function flush() {
    if (!ok()) return;
    const q = safe(() => JSON.parse(localStorage.getItem(QKEY) || "[]"), []);
    if (!q.length) return;
    try { await send(q); safe(() => localStorage.removeItem(QKEY)); } catch (e) { /* بعداً دوباره */ }
  }

  window.saveResult = async function (r) {
    if (!ok()) return;
    const row = { device_id: deviceId(), ...r };
    try { await send([row]); }
    catch (e) {
      const q = safe(() => JSON.parse(localStorage.getItem(QKEY) || "[]"), []);
      q.push(row);
      safe(() => localStorage.setItem(QKEY, JSON.stringify(q)));
    }
  };
  window.addEventListener("online", flush);
  window.addEventListener("load", flush);
})();

/* ---------- پیشنهاد نصب (همه‌ی سیستم‌عامل‌ها) ---------- */
(function () {
  const banner = document.getElementById("installBanner");
  if (!banner) return;
  const msg = document.getElementById("installMsg");
  const btn = document.getElementById("installBtn");
  const close = document.getElementById("installClose");
  const DKEY = "moghz_install_dismissed";

  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (standalone) return;

  const ua = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isSafari = /^((?!chrome|android|crios|fxios|edgios).)*safari/i.test(ua);
  const isMac = /Macintosh/.test(ua) && !isIOS;
  const isFirefox = /firefox|fxios/i.test(ua);

  const dismissed = (() => { try { return Date.now() - +localStorage.getItem(DKEY) < 7 * 864e5; } catch (e) { return false; } })();
  if (dismissed) return;

  const show = (text, withBtn) => {
    msg.innerHTML = text;
    btn.style.display = withBtn ? "" : "none";
    banner.classList.add("show");
  };

  let deferred = null;
  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    deferred = e;
    const where = /Android/.test(ua) ? "روی صفحه‌ی اصلی گوشی" : "روی دسکتاپ و منوی استارت";
    show(`«مغزستان» را نصب کنید تا ${where} مثل یک برنامه باز شود.`, true);
  });

  btn.onclick = async () => {
    if (!deferred) return;
    deferred.prompt();
    await deferred.userChoice;
    deferred = null;
    banner.classList.remove("show");
  };

  window.addEventListener("appinstalled", () => banner.classList.remove("show"));

  close.onclick = () => {
    banner.classList.remove("show");
    try { localStorage.setItem(DKEY, String(Date.now())); } catch (e) {}
  };

  // مرورگرهایی که beforeinstallprompt ندارند: راهنمای دستی
  setTimeout(() => {
    if (banner.classList.contains("show") || deferred) return;
    if (isIOS && isSafari) {
      show(`برای نصب: دکمه‌ی <b>Share</b> (اشتراک‌گذاری) را بزنید، سپس <b>Add to Home Screen</b>.`, false);
    } else if (isIOS) {
      show(`برای نصب، این صفحه را در <b>Safari</b> باز کنید و از Share گزینه‌ی <b>Add to Home Screen</b> را بزنید.`, false);
    } else if (isMac && isSafari) {
      show(`برای نصب: منوی <b>File</b> ← <b>Add to Dock</b>.`, false);
    } else if (isFirefox) {
      show(`برای نصب به‌صورت برنامه، سایت را در <b>Chrome</b> یا <b>Edge</b> باز کنید.`, false);
    }
  }, 2500);
})();
