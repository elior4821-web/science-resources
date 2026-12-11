/* הג'יני של ה-AI — קוד משותף לטלפון ולמסך המרצה */
var GENIE = (function () {
  var TOPIC = 'elior-genie-r7q2kx9w';
  var NTFY = 'https://ntfy.sh/';
  var KEYS = ['subj', 'act', 'place', 'det', 'style'];
  var G = {
    subj:  { t: 'מי?',            q: 'איזו חיה?',     o: [['dragon','🐲','דרקון קטן'],['cat','🐱','חתול'],['dog','🐶','כלב'],['uni','🦄','חד-קרן']] },
    act:   { t: 'מה הוא עושה?',   q: 'מה הוא עושה?',  o: [['ice','🍦','אוכל גלידה'],['guitar','🎸','מנגן בגיטרה'],['surf','🌊','גולש על גל'],['book','📖','קורא ספר']] },
    place: { t: 'איפה?',          q: 'איפה?',         o: [['space','🪐','בחלל'],['beach','🏖️','על חוף הים'],['castle','🏰','בטירה'],['forest','🌲','ביער קסום']] },
    det:   { t: 'פרט מיוחד',      q: 'איזה פרט?',     o: [['crown','👑','עם כתר זהב'],['glasses','🕶️','עם משקפי שמש'],['hat','🎩','עם כובע קוסמים'],['scarf','🧣','עם צעיף אדום']] },
    style: { t: 'באיזה סגנון?',   q: 'באיזה סגנון?',  o: [['cartoon','🖍️','בסגנון מצויר'],['pencil','✏️','בציור עיפרון'],['pixel','👾','בסגנון פיקסלים'],['water','🎨','בצבעי מים']] }
  };
  var TARGET = { subj: 'dragon', act: 'ice', place: 'beach', det: 'glasses', style: 'pencil' };
  var DEMO = { subj: 'cat', act: 'guitar', place: 'space', det: 'crown', style: 'cartoon' };

  function opt(k, v) { var a = G[k].o; for (var i = 0; i < a.length; i++) if (a[i][0] === v) return a[i]; return null; }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clean(s) { var o = {}; s = s || {}; KEYS.forEach(function (k) { if (s[k] && opt(k, s[k])) o[k] = s[k]; }); return o; }

  function promptText(s) {
    var p = KEYS.map(function (k) { var o = s[k] ? opt(k, s[k]) : null; return o ? o[2] : null; });
    var t = 'צייר לי ' + (p[0] || 'חיה');
    if (p[1]) t += ' ' + p[1];
    if (p[2]) t += ' ' + p[2];
    if (p[3]) t += ', ' + p[3];
    if (p[4]) t += ', ' + p[4];
    return t;
  }

  /* check: null = no marks, otherwise compare with TARGET */
  function promptHTML(s, check, showHoles) {
    var h = '<span class="pw">צייר לי</span> ';
    KEYS.forEach(function (k, i) {
      var o = s[k] ? opt(k, s[k]) : null;
      var sep = i >= 3 ? '<span class="pw">, </span>' : (i > 0 ? ' ' : '');
      var mark = '';
      if (check) mark = s[k] === TARGET[k] ? ' ok' : ' bad';
      if (o) h += sep + '<b class="pt' + mark + '">' + esc(o[2]) + '</b>';
      else if (k === 'subj' && !showHoles) h += '<b class="pt' + mark + '">חיה</b>';
      else if (showHoles || check) h += (i > 0 ? ' ' : '') + '<i class="ph' + mark + '">' + G[k].q + '</i>';
    });
    return h;
  }

  /* ---------- drawing ---------- */
  var EF = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  function E(c, ch, x, y, s) { c.font = Math.max(4, s) + 'px ' + EF; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, x, y); }
  function rnd(seed) { var a = seed; return function () { a = (a * 16807) % 2147483647; return a / 2147483647; }; }

  var BG = { space: ['#070a24', '#2b1d62'], beach: ['#86d4f6', '#fde8b4'], castle: ['#4b2f86', '#f2a2c6'], forest: ['#0f3a2a', '#3f8a4f'], none: ['#7d838e', '#b9bdc4'] };

  function scene(c, w, h, s) {
    var pl = s.place || 'none', r = rnd(11), i;
    var g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, BG[pl][0]); g.addColorStop(1, BG[pl][1]);
    c.fillStyle = g; c.fillRect(0, 0, w, h);

    if (pl === 'space') {
      c.fillStyle = '#fff';
      for (i = 0; i < 70; i++) { c.globalAlpha = 0.35 + r() * 0.65; c.beginPath(); c.arc(r() * w, r() * h, (0.4 + r() * 1.4) * h / 300, 0, 7); c.fill(); }
      c.globalAlpha = 1; E(c, '🪐', w * 0.84, h * 0.2, h * 0.2); E(c, '🌙', w * 0.13, h * 0.17, h * 0.13);
    } else if (pl === 'beach') {
      c.fillStyle = '#2f9fd4'; c.fillRect(0, h * 0.56, w, h * 0.16);
      c.fillStyle = '#f0cf86'; c.fillRect(0, h * 0.72, w, h * 0.28);
      E(c, '☀️', w * 0.86, h * 0.16, h * 0.18); E(c, '🌴', w * 0.1, h * 0.56, h * 0.32); E(c, '🐚', w * 0.86, h * 0.86, h * 0.08);
    } else if (pl === 'castle') {
      E(c, '🏰', w * 0.82, h * 0.46, h * 0.42); E(c, '✨', w * 0.14, h * 0.18, h * 0.1);
      c.fillStyle = 'rgba(40,20,70,.35)'; c.fillRect(0, h * 0.8, w, h * 0.2);
    } else if (pl === 'forest') {
      [[0.08, 0.5, 0.36], [0.92, 0.48, 0.4], [0.24, 0.36, 0.24], [0.76, 0.34, 0.22]].forEach(function (t) { E(c, '🌲', w * t[0], h * t[1], h * t[2]); });
      E(c, '🍄', w * 0.17, h * 0.86, h * 0.12); c.fillStyle = '#ffe98a';
      for (i = 0; i < 16; i++) { c.globalAlpha = 0.4 + r() * 0.6; c.beginPath(); c.arc(r() * w, r() * h * 0.7, h / 110, 0, 7); c.fill(); }
      c.globalAlpha = 1;
    } else {
      c.fillStyle = 'rgba(255,255,255,.18)';
      for (i = 0; i < 6; i++) { c.beginPath(); c.ellipse(r() * w, r() * h, w * (0.15 + r() * 0.2), h * (0.06 + r() * 0.08), 0, 0, 7); c.fill(); }
    }

    var cx = w * 0.5, cy = h * 0.53, S = h * 0.4;
    if (s.act === 'surf') for (i = 0; i < 5; i++) E(c, '🌊', w * (0.1 + i * 0.2), cy + S * 0.62, S * 0.5);

    c.save(); c.translate(cx, cy); if (s.act === 'surf') c.rotate(-0.16);
    if (!s.subj) {
      c.fillStyle = 'rgba(60,64,74,.6)'; c.beginPath(); c.ellipse(0, 0, S * 0.58, S * 0.46, 0.2, 0, 7); c.fill();
      c.fillStyle = 'rgba(60,64,74,.45)'; c.beginPath(); c.ellipse(S * 0.35, S * 0.25, S * 0.25, S * 0.18, 0, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.font = '700 ' + (S * 0.62) + 'px Rubik,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, S * 0.04);
    } else {
      E(c, opt('subj', s.subj)[1], 0, 0, S);
    }
    if (s.det === 'crown') E(c, '👑', 0, -S * 0.52, S * 0.42);
    if (s.det === 'hat') E(c, '🎩', 0, -S * 0.55, S * 0.46);
    if (s.det === 'glasses') E(c, '🕶️', 0, -S * 0.05, S * 0.44);
    if (s.det === 'scarf') E(c, '🧣', 0, S * 0.46, S * 0.4);
    c.restore();

    if (s.act === 'ice') E(c, '🍦', cx - S * 0.66, cy + S * 0.18, S * 0.46);
    if (s.act === 'guitar') E(c, '🎸', cx + S * 0.66, cy + S * 0.22, S * 0.52);
    if (s.act === 'book') E(c, '📖', cx - S * 0.62, cy + S * 0.3, S * 0.42);

    if (s.style === 'pencil') {
      c.strokeStyle = 'rgba(30,30,30,.13)'; c.lineWidth = Math.max(1, h / 300);
      for (i = -h; i < w; i += h / 26) { c.beginPath(); c.moveTo(i, h); c.lineTo(i + h, 0); c.stroke(); }
    }
    if (s.style === 'water') {
      for (i = 0; i < 18; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.05 + r() * 0.08) + ')'; c.beginPath(); c.arc(r() * w, r() * h, h * (0.05 + r() * 0.12), 0, 7); c.fill(); }
    }
  }

  function render(cv, s, zoom) {
    s = s || {};
    var W = Math.max(1, cv.clientWidth), H = Math.max(1, cv.clientHeight);
    var d = Math.min(3, (window.devicePixelRatio || 1) * (zoom || 1));
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    var c = cv.getContext('2d');
    cv.setAttribute('data-style', s.style || '');
    if (s.style === 'pixel') {
      var lw = Math.max(36, Math.round(W / 7)), lh = Math.max(22, Math.round(H / 7));
      var o = document.createElement('canvas'); o.width = lw; o.height = lh;
      scene(o.getContext('2d'), lw, lh, s);
      c.imageSmoothingEnabled = false; c.drawImage(o, 0, 0, cv.width, cv.height);
    } else {
      c.setTransform(d, 0, 0, d, 0, 0); scene(c, W, H, s);
    }
  }

  document.head.insertAdjacentHTML('beforeend',
    '<style>canvas[data-style=pencil]{filter:grayscale(1) contrast(1.3) brightness(1.12)}' +
    'canvas[data-style=water]{filter:blur(1.5px) saturate(.75) brightness(1.08)}' +
    'canvas[data-style=cartoon]{filter:saturate(1.6) contrast(1.12)}</style>');

  /* ---------- live channel (ntfy.sh, no sign-up) ---------- */
  function send(payload) {
    return fetch(NTFY + TOPIC, { method: 'POST', body: JSON.stringify(payload) }).then(function (r) { if (!r.ok) throw new Error(r.status); return r; });
  }
  function listen(since, onMsg, onState) {
    var es = new EventSource(NTFY + TOPIC + '/sse?since=' + since);
    es.onopen = function () { onState(true); };
    es.onerror = function () { onState(false); };
    es.onmessage = function (e) {
      try { var m = JSON.parse(e.data); if (m.event === 'message') onMsg(JSON.parse(m.message), m.time); } catch (x) {}
    };
    return function () { es.close(); };
  }

  return { KEYS: KEYS, G: G, TARGET: TARGET, DEMO: DEMO, opt: opt, esc: esc, clean: clean, promptText: promptText, promptHTML: promptHTML, render: render, send: send, listen: listen };
})();
