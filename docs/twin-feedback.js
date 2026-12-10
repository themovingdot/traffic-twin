/*! Traffic Twin feedback card (FEEDBACK_KIT_V1, 2026-12-10). The Moving Dot Ltd.
 * Richer feedback card for the traffic twins, the global Traffic Twin page and the GitHub page.
 * It sends through the shared The Moving Dot feedback pipe (themovingdot.com/assets/feedback.js ->
 * private feedback inbox); the Twin manager bridge turns each message into a private GitHub issue.
 *
 *   <script src="twin-feedback.js?v=1" data-city="doha" defer></script>
 *     data-city     city id (birmingham, london, abu-dhabi, dubai, riyadh, doha, global, github-page)
 *     data-site     inbox site name, only used when the page has no feedback.js of its own (default traffic-twin)
 *     data-source   twin-card (default) | global-card | github-page
 *     data-tab      "on" = draw a floating Feedback tab (pages without their own Feedback button)
 *     data-issues   optional link to a public GitHub "new issue" page, shown under the card
 *
 * The twins' own Feedback button calls TMDFeedback.open(); this script makes that open the card below.
 * window.TwinFeedback.open({category, message, meta}) opens it from code (for example from the Copilot).
 */
(function () {
  'use strict';
  if (window.TwinFeedback) return;
  var me = document.currentScript || document.querySelector('script[src*="twin-feedback.js"]');
  var opt = function (n, d) { var v = me && me.getAttribute('data-' + n); return v == null || v === '' ? d : v; };
  var CITY = opt('city', 'global'), SOURCE = opt('source', 'twin-card'), ISSUES = opt('issues', '');
  var SHARED = 'https://themovingdot.com/assets/feedback.js';
  var EMAIL_RE = /^[^\s@<>()",;]+@[^\s@<>()",;]+\.[^\s@<>()",;]{2,}$/;

  var AR = function () { var l = (document.documentElement.lang || '') + ' ' + (document.documentElement.dir || ''); return /\bar\b|rtl/i.test(l); };
  var T = {
    en: { title: 'Tell us what you think', idea: 'Idea', bug: 'Bug', data: 'Looks wrong', question: 'Question', other: 'Other',
      ph: 'What would you like to tell us?', mail: 'Your email (optional, only to reply)', send: 'Send',
      note: 'We read every message. Please don\'t include personal details.', thanks: 'Thanks, received. It goes straight to the team.',
      thanksMail: 'Thanks! We will reply to ', fail: 'Could not send. Please try again in a moment.', badMail: 'That email does not look right.',
      wait: 'Please wait a few seconds before sending again.', issues: 'Or open a public issue on GitHub', close: 'Close', view: 'Your current view is attached so we can see what you see.' },
    ar: { title: 'أخبرنا برأيك', idea: 'فكرة', bug: 'خلل', data: 'يبدو خاطئاً', question: 'سؤال', other: 'أخرى',
      ph: 'ماذا تود أن تخبرنا؟', mail: 'بريدك الإلكتروني (اختياري، للرد فقط)', send: 'إرسال',
      note: 'نقرأ كل رسالة. يرجى عدم كتابة بيانات شخصية.', thanks: 'شكراً، وصلت رسالتك إلى الفريق.',
      thanksMail: 'شكراً! سنرد على ', fail: 'تعذّر الإرسال. حاول مرة أخرى بعد قليل.', badMail: 'البريد الإلكتروني غير صحيح.',
      wait: 'انتظر بضع ثوانٍ قبل الإرسال مرة أخرى.', issues: 'أو افتح بلاغاً عاماً على GitHub', close: 'إغلاق', view: 'نرفق العرض الحالي لنرى ما تراه.' }
  };
  var CATS = ['idea', 'bug', 'data', 'question', 'other'];
  var KIND = { idea: 'feedback', bug: 'bug', data: 'bug', question: 'feedback', other: 'feedback' };

  // ---- the shared pipe: use the page's own feedback.js, or load it (without its floating tab) ----
  function pipe() { return window.TMDFeedback && window.TMDFeedback.send ? window.TMDFeedback : null; }
  if (!document.querySelector('script[src*="themovingdot.com/assets/feedback.js"]')) {
    var s = document.createElement('script');
    s.src = SHARED; s.defer = true; s.setAttribute('data-site', opt('site', 'traffic-twin')); s.setAttribute('data-button', 'off');
    document.head.appendChild(s);
  }

  function context(extra) {
    var m = { source: SOURCE, city: CITY, kit: 'FEEDBACK_KIT_V1' };
    try { var u = new URL(location.href); u.searchParams.delete('open'); m.view = u.toString().slice(0, 600); } catch (e) { m.view = location.href.slice(0, 600); }
    try { if (window.__sim && typeof window.__sim.t === 'number') m.sim_t = Math.round(window.__sim.t); } catch (e) { /* no sim */ }
    m.screen = (window.innerWidth || 0) + 'x' + (window.innerHeight || 0);
    if (extra) for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) m[k] = extra[k];
    return m;
  }

  var lastSent = 0;
  function send(cat, message, email, extra) {
    var p = pipe();
    if (!p) return Promise.reject(new Error('pipe not ready'));
    if (Date.now() - lastSent < 8000) return Promise.reject(new Error('wait'));
    lastSent = Date.now();
    var meta = context(extra); meta.category = cat;
    return p.send({ kind: KIND[cat] || 'feedback', email: email || null, message: message, meta: meta, page: location.pathname });
  }

  // ---- the card (shadow DOM, so the twin's CSS never touches it) ----
  var host, root, ui = null;
  function build() {
    host = document.createElement('div');
    host.setAttribute('data-twin-feedback', '');
    host.style.cssText = 'position:fixed;z-index:9000;top:0;left:0;width:0;height:0;';
    root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    root.innerHTML = '<style>' +
      ':host{all:initial}*{box-sizing:border-box;font-family:Inter,"DM Sans",system-ui,-apple-system,"Segoe UI",sans-serif}' +
      '.w{--bg:#fff;--fg:#14161a;--mute:#5b6068;--line:rgba(0,0,0,.14);--acc:#0b5d63;color:var(--fg)}' +
      '.tab{position:fixed;top:50%;left:0;transform:translateY(-50%);writing-mode:vertical-rl;border:1px solid var(--line);border-left:0;background:var(--bg);color:var(--fg);border-radius:0 10px 10px 0;padding:14px 9px;font-size:13px;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.18);min-width:36px;opacity:.92}' +
      '.w[dir=rtl] .tab{left:auto;right:0;border-left:1px solid var(--line);border-right:0;border-radius:10px 0 0 10px}' +
      '.p{position:fixed;bottom:16px;left:16px}.w[dir=rtl] .p{left:auto;right:16px}' +
      '.tab:hover,.tab:focus-visible{border-color:var(--acc);outline:none}' +
      '.p{width:330px;max-width:calc(100vw - 32px);background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:16px;box-shadow:0 18px 44px rgba(0,0,0,.28)}' +
      '.h{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;font-size:16px;font-weight:600}' +
      '.x{background:none;border:none;color:var(--mute);font-size:22px;cursor:pointer;line-height:1;min-width:44px;min-height:44px;margin:-12px -12px -12px 0}' +
      '.k{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}' +
      '.k button{flex:1 1 auto;border:1px solid var(--line);background:none;color:var(--mute);border-radius:999px;padding:8px 10px;font-size:13px;cursor:pointer;min-height:36px}' +
      '.k button[aria-pressed="true"]{border-color:var(--acc);color:var(--fg);background:rgba(11,93,99,.10);font-weight:600}' +
      'textarea,input{width:100%;border:1px solid var(--line);background:none;color:var(--fg);border-radius:10px;padding:10px 12px;font-size:16px;margin-bottom:8px;resize:vertical}' +
      'textarea:focus,input:focus,.k button:focus-visible,.s:focus-visible{outline:2px solid var(--acc);outline-offset:1px}' +
      'input.bad{border-color:#c62828}' +
      '.s{width:100%;border:none;border-radius:10px;padding:12px;font-size:15px;font-weight:600;color:#fff;background:var(--acc);cursor:pointer;min-height:44px}' +
      '.s:disabled{opacity:.6;cursor:default}' +
      '.n{font-size:12.5px;color:var(--mute);margin:8px 0 0;line-height:1.4}.m{font-size:13.5px;margin:8px 0 0}.m.bad{color:#c62828}' +
      '.n a{color:var(--acc)}[hidden]{display:none!important}' +
      '@media (prefers-color-scheme:dark){.w.auto{--bg:#16181c;--fg:#eceef1;--mute:#a4a9b1;--line:rgba(255,255,255,.16);--acc:#5ec2c9}}' +
      '</style><div class="w auto">' +
      '<button class="tab" type="button" hidden></button>' +
      '<form class="p" hidden novalidate>' +
      '<div class="h"><span class="ti"></span><button class="x" type="button">&times;</button></div>' +
      '<div class="k" role="group"></div>' +
      '<textarea rows="4" maxlength="3500"></textarea>' +
      '<input type="email" autocomplete="email" maxlength="254">' +
      '<button class="s" type="submit"></button>' +
      '<p class="m" role="status" hidden></p>' +
      '<p class="n"></p>' +
      '</form></div>';
    document.body.appendChild(host);
    var w = root.querySelector('.w'), tab = root.querySelector('.tab'), form = root.querySelector('form'), k = root.querySelector('.k');
    var msg = root.querySelector('textarea'), mail = root.querySelector('input'), btn = root.querySelector('.s'), note = root.querySelector('.m'), foot = root.querySelector('.n');
    var cat = 'idea', extra = null;
    function words() {
      var t = AR() ? T.ar : T.en;
      w.dir = AR() ? 'rtl' : 'ltr';
      tab.textContent = AR() ? 'ملاحظات' : 'Feedback';
      root.querySelector('.ti').textContent = t.title;
      root.querySelector('.x').setAttribute('aria-label', t.close);
      form.setAttribute('aria-label', t.title);
      k.setAttribute('aria-label', t.title);
      k.innerHTML = '';
      CATS.forEach(function (c) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = t[c]; b.setAttribute('data-c', c);
        b.setAttribute('aria-pressed', String(c === cat));
        b.onclick = function () { cat = c; Array.prototype.forEach.call(k.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); };
        k.appendChild(b);
      });
      msg.placeholder = t.ph; msg.setAttribute('aria-label', t.ph);
      mail.placeholder = t.mail; mail.setAttribute('aria-label', t.mail);
      btn.textContent = t.send;
      foot.textContent = t.note + ' ' + (CITY !== 'github-page' ? t.view : '');
      if (ISSUES) { var a = document.createElement('a'); a.href = ISSUES; a.target = '_blank'; a.rel = 'noopener'; a.textContent = t.issues; foot.appendChild(document.createElement('br')); foot.appendChild(a); }
      return t;
    }
    function show(open) {
      form.hidden = !open;
      tab.hidden = open || opt('tab', 'off') !== 'on';
      if (open) { words(); note.hidden = true; setTimeout(function () { msg.focus(); }, 30); }
    }
    tab.onclick = function () { show(true); };
    root.querySelector('.x').onclick = function () { show(false); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !form.hidden) show(false); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var t = words(), text = msg.value.trim(), email = mail.value.trim();
      var bad = email && !EMAIL_RE.test(email);
      mail.classList.toggle('bad', !!bad);
      if (!text) { msg.focus(); return; }
      if (bad) { note.hidden = false; note.className = 'm bad'; note.textContent = t.badMail; mail.focus(); return; }
      btn.disabled = true;
      send(cat, text, email, extra).then(function () {
        msg.value = ''; mail.value = ''; extra = null;
        note.hidden = false; note.className = 'm'; note.textContent = email ? t.thanksMail + email + '.' : t.thanks;
        setTimeout(function () { btn.disabled = false; show(false); }, 2400);
      }, function (err) {
        btn.disabled = false; note.hidden = false; note.className = 'm bad';
        note.textContent = err && err.message === 'wait' ? t.wait : t.fail;
      });
    });
    words(); show(false);
    ui = {
      open: function (o) {
        o = o || {};
        if (o.category && CATS.indexOf(o.category) >= 0) cat = o.category;
        show(true);
        if (o.message) msg.value = String(o.message).slice(0, 3500);
        extra = o.meta || null;
        Array.prototype.forEach.call(k.children, function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-c') === cat)); });
      }
    };
  }

  // ---- take over TMDFeedback.open (the twins' own Feedback button calls it) ----
  function claim() {
    var p = window.TMDFeedback;
    if (!p) return false;
    try {
      var ours = function () { if (ui) ui.open(); };
      Object.defineProperty(p, 'open', { configurable: true, get: function () { return ours; }, set: function () { /* keep ours */ } });
    } catch (e) { p.open = function () { if (ui) ui.open(); }; }
    return true;
  }
  function start() {
    build();
    if (!claim()) { var n = 0, iv = setInterval(function () { if (claim() || ++n > 200) clearInterval(iv); }, 100); }
  }
  window.TwinFeedback = { open: function (o) { if (ui) ui.open(o); }, send: send, city: CITY };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
